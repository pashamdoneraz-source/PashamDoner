const test=require('node:test');
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const password=crypto.randomUUID();
process.env.PASAM_LOGIN='local.'+crypto.scryptSync(password,'local',32).toString('hex');
const data=new Map();
const sdk=require('@vercel/blob');
require.cache[require.resolve('@vercel/blob')].exports={
  BlobPreconditionFailedError:sdk.BlobPreconditionFailedError,
  async get(name,opts){
    assert.equal(opts.access,'private');
    if(!data.has(name)) return null;
    const {content,etag}=data.get(name);
    const compressed=content.length>1024 && opts.headers?.['Accept-Encoding']!=='identity';
    return {stream:content,blob:{etag:compressed?'W/'+etag:etag}};
  },
  async put(name,content,opts){
    assert.equal(opts.access,'private');
    if(opts.ifMatch!==data.get(name)?.etag) throw new sdk.BlobPreconditionFailedError();
    data.set(name,{content,etag:crypto.randomUUID()});
  }
};
const handler=require('../api/menu');
let session='';
async function call(body,cookie=session,expected=200){
  const headers={cookie,origin:'https://test.invalid',host:'test.invalid','content-type':'application/json'};
  let result;
  const res={
    setHeader(name,value){if(name==='Set-Cookie') session=value.split(';')[0]},
    end(json){result=JSON.parse(json)}
  };
  await handler({method:body?'POST':'GET',headers,body,socket:{remoteAddress:'localhost'}},res);
  assert.equal(res.statusCode,expected);
  return result;
}
test('private feedback, menu mutations and session expiry',async()=>{
  const start=await call();
  assert.deepEqual(start.items.filter(p=>p.group==='pide').map(p=>[p.weight,p.options[0].price]),[[260,6.5],[290,6.7],[230,6.8],[280,8],[380,8.5],[340,9]]);
  await call({action:'edit'},'',401);
  await call({action:'notes'},'',401);
  await call({action:'login',password:'wrong'},'',401);
  await call({action:'login',password});
  const item={...start.items[0],name:'Sample'};
  const add={action:'create',version:start.version,item};
  const created=await call(add);
  const id=created.items.at(-1).id;
  await call(add,session,409);
  const edit={action:'edit',version:created.version,item:{...item,blocked:true},id};
  await call({...edit,item:{...item,options:[]}},session,400);
  const updated=await call(edit);
  assert.equal((await call(null,'')).items.at(-1).blocked,true);
  const removed=await call({action:'delete',id,version:updated.version});
  assert.deepEqual(removed.items,start.items);
  const note={action:'feedback',stars:4,text:'Private note',name:''};
  assert.deepEqual(await call(note,'',201),{ok:true});
  await call({action:'notes'},'',401);
  await call({action:'notes'},'__Host-pasam='+'a'.repeat(64),401);
  await call(note,'',429);
  assert(!JSON.stringify(await call(null,'')).includes(note.text));
  const {entries}=await call({action:'notes'});
  assert.equal(entries[0].text,note.text);
  await call({action:'discard',id:entries[0].id});
  assert.deepEqual((await call({action:'notes'})).entries,[]);
  const old=session;
  await call({action:'password',password,fresh:crypto.randomUUID()});
  await call({action:'notes'},old,401);
  const current=session;
  await call({action:'logout'});
  await call({action:'notes'},current,401);
});
