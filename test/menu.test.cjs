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

test('holiday deals use Baku days, keep base prices and never stack',async t=>{
  let now=Date.parse('2026-12-31T19:59:59Z');
  t.mock.method(Date,'now',()=>now);
  await call({action:'catalog'},'',401);
  await call({action:'saveDeal'},'',401);
  data.clear();
  await call({action:'login',password},'');
  let panel=await call({action:'catalog'});
  const base=panel.items;
  const deal={title:'Yeni il',percent:15,scope:'all',from:'2027-01-01',until:'2027-01-02',enabled:true};
  const save=(fields={},expected=200)=>call({action:'saveDeal',version:panel.version,deal:{...deal,...fields}},session,expected);
  for(const fields of [{percent:0},{percent:101},{percent:2.5},{from:'2026-02-30'},{until:'2026-12-31'},{scope:'item:missing'},{title:'  '}]) await save(fields,400);
  assert.equal(panel.today,'2026-12-31');
  panel=await save();
  const waiting=await call(null,'');
  assert.equal(waiting.deals,undefined);
  assert.equal(waiting.offers,undefined);
  now+=1000;
  const active=await call(null,'');
  assert.notEqual(active.version,waiting.version);
  assert.equal(active.items[0].options[0].saleCents,238);
  assert.equal(active.items[0].options[0].price,2.8);
  const pizza=active.items.find(p=>p.group==='pizza');
  assert.equal(pizza.options[1].saleCents,Math.round(pizza.options[1].price*85));
  assert.equal(pizza.options[2].saleCents,undefined);
  panel=await save({percent:20,scope:'group:chicken'});
  panel=await save({percent:30,scope:'item:'+base[0].id});
  const best=await call(null,'');
  assert.equal(best.items[0].options[0].saleCents,196);
  assert.equal(best.items[1].options[0].saleCents,240);
  panel=await call({action:'edit',item:base[0],id:base[0].id,version:panel.version});
  assert.equal(panel.deals.length,3);
  assert.deepEqual(panel.items,base);
  panel=await call({action:'deleteDeal',id:panel.deals[2].id,version:panel.version});
  panel=await call({action:'saveDeal',id:panel.deals[1].id,version:panel.version,deal:{...panel.deals[1],enabled:false}});
  now=Date.parse('2027-01-02T19:59:59Z');
  assert.equal((await call(null,'')).items[0].options[0].saleCents,238);
  now+=1000;
  assert.deepEqual((await call(null,'')).items,base);
});

test('holiday presets are admin-only, versioned and independent of discounts',async()=>{
  const {holidayThemes,holidayMusic}=require('../themes');
  data.clear();
  const start=await call();
  assert.deepEqual(start.theme,{id:'winter',music:true});
  const activate={action:'setTheme',version:start.version,theme:{id:'novruz',music:true}};
  await call(activate,'',401);
  await call({action:'login',password},'');
  for(const theme of [null,{id:'fake',music:true},{id:'winter',music:1}]) await call({...activate,theme},session,400);
  let panel=await call(activate);
  await call(activate,session,409);
  assert.deepEqual((await call(null,'')).theme,activate.theme);
  const custom={id:'novruz',music:true,track:'snow'};
  await call({...activate,version:panel.version,theme:{...custom,track:'unknown'}},session,400);
  panel=await call({...activate,version:panel.version,theme:custom});
  assert.deepEqual((await call(null,'')).theme,custom);
  const deal={title:'Test',percent:10,scope:'all',from:panel.today,until:panel.today,enabled:true};
  panel=await call({action:'saveDeal',version:panel.version,deal});
  panel=await call({action:'edit',item:panel.items[0],id:panel.items[0].id,version:panel.version});
  assert.deepEqual(panel.theme,custom);
  const discounted=(await call(null,'')).items;
  assert.ok(discounted[0].options[0].saleCents);
  for(const {file} of holidayMusic){
    assert.ok(require('node:fs').statSync(require.resolve('../assets/'+file+'.mp3')).size>0);
  }
  for(const {id} of holidayThemes){
    panel=await call({...activate,version:panel.version,theme:{id,music:false}});
    assert.deepEqual((await call(null,'')).theme,{id,music:false});
  }
  await call({...activate,version:panel.version,theme:{id:'off',music:true}});
  const plain=await call(null,'');
  assert.deepEqual(plain.theme,{id:'off',music:false});
  assert.deepEqual(plain.items,discounted);
});
