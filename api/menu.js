const {randomBytes,randomUUID,createHash,createHmac,scrypt,timingSafeEqual} = require('node:crypto');
const derive = require('node:util').promisify(scrypt);
const {categories,initialItems} = require('../menu');
const {holidayThemes,holidayMusic,defaultTheme}=require('../themes');
const digest = value => createHash('sha256').update(value).digest('hex');
const bootstrap = process.env.PASAM_LOGIN?.trim();
const reject = (status,message) => { throw Object.assign(new Error(message), {http:status}); };
const invalid = () => reject(400,'Məlumatları yoxlayın.');
const conflict = () => reject(409,'Məlumat dəyişib. Səhifəni yeniləyib yenidən cəhd edin.');
const blob = require('@vercel/blob');
async function read(key,empty) {
  // Compressed transfers can return a weak ETag. Conditional writes require
  // the original representation's strong ETag from the same read.
  const result = await blob.get(key+'.json',{
    access:'private',useCache:false,headers:{'Accept-Encoding':'identity'}
  });
  return result ? {data:await new Response(result.stream).json(),etag:result.blob.etag} : {data:empty};
}
async function save(key,record) {
  try {
    await blob.put(key+'.json',JSON.stringify(record.data),{
      access:'private',addRandomSuffix:false,contentType:'application/json',
      ...(record.etag ? {ifMatch:record.etag} : {allowOverwrite:false})
    });
  } catch (e) {
    if (e instanceof blob.BlobPreconditionFailedError || /already exists/i.test(e.message)) conflict();
    throw e;
  }
}
function str(s,max=100,optional=false) {
  if (typeof s!=='string' || s.length>max || (!optional&&!s.trim()) || /[\x00-\x08\x0b-\x1f]/.test(s)) invalid();
  return s.trim();
}
function id(value) {
  if (!/^[a-z0-9-]{1,48}$/.test(str(value,48))) invalid();
  return value;
}
function validate(p) {
  if (!p || !categories.some(g=>g.key===p.group) || !Number.isInteger(p.weight) || p.weight<0 || p.weight>99999) invalid();
  if (!Array.isArray(p.options) || !p.options.length || p.options.length>20 || !Array.isArray(p.contents) || p.contents.length>40) invalid();
  const options = p.options.map(v=>{
    if (!v) invalid();
    const price=v.price;
    if (!(price===null && v.blocked===true) && !(Number.isFinite(price)&&price>0&&price<100000&&Math.abs(Math.round(price*100)-price*100)<1e-7)) invalid();
    return {id:id(v.id),label:str(v.label,50,p.options.length===1),price,blocked:v.blocked===true};
  });
  for (const key of ['id','label']) if (new Set(options.map(v=>v[key])).size!==options.length) invalid();
  const contents = p.contents.map(row=>{
    if (!Array.isArray(row)||!Number.isInteger(row[0])||row[0]<1||row[0]>999) invalid();
    return [row[0],str(row[1])];
  });
  return {id:id(p.id),group:p.group,name:str(p.name),weight:p.weight,details:str(p.details,600,true),blocked:p.blocked===true,contents,options};
}
const attempts = new Map();
function throttle(key,max) {
  const now=Date.now();
  for(const [k,v] of attempts) if(v.until<=now) attempts.delete(k);
  const entry=attempts.get(key)||{n:0,until:now+300000};
  attempts.set(key,entry);
  if (++entry.n>max) reject(429,'Bir az sonra yenidən cəhd edin.');
}
async function verify(password,encoded) {
  const [salt,hash]=encoded.split('.');
  const key=await derive(str(password,128),salt,32);
  if(!timingSafeEqual(key,Buffer.from(hash,'hex'))) reject(401,'Şifrə yanlışdır.');
}
const bakuCalendar = new Intl.DateTimeFormat('sv-SE', {
  timeZone:'Asia/Baku',year:'numeric',month:'2-digit',day:'2-digit'
});
const today = () => bakuCalendar.format(Date.now());
function dateField(day) {
  if(typeof day !== 'string' || !/^20[0-9]{2}-[0-9]{2}-[0-9]{2}$/.test(day)) invalid();
  const parsed=new Date(day+'T00:00:00Z');
  if(!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0,10)!==day) invalid();
  return day;
}
function validateDeal(deal,items) {
  if(!deal || typeof deal.enabled!=='boolean' || !Number.isInteger(deal.percent) ||
     deal.percent<1 || deal.percent>100) invalid();
  const from=dateField(deal.from), until=dateField(deal.until);
  if(until<from) reject(400,'Bitmə tarixi başlanğıcdan əvvəl ola bilməz.');
  const scope=deal.scope;
  if(scope!=='all' && !categories.some(c=>scope==='group:'+c.key) &&
     !items.some(p=>scope==='item:'+p.id)) invalid();
  return {title:str(deal.title,80),from,until,scope,percent:deal.percent,enabled:deal.enabled};
}
// Never persist promotional prices. Select the best deal per item at request time.
function publicMenu({items,version,deals=[],theme=defaultTheme}) {
  const day=today();
  const active=deals.filter(d=>d.enabled && d.from<=day && day<=d.until)
    .sort((a,b)=>b.percent-a.percent);
  if(!active.length) return {items,version,theme};
  const offers=new Map();
  const menu=items.map(p=>{
    const deal=active.find(d=>d.scope==='all'||d.scope==='group:'+p.group||d.scope==='item:'+p.id);
    if(!deal || p.blocked) return p;
    const options=p.options.map(v=>{
      if(v.blocked||v.price===null) return v;
      const cents=Math.round(v.price*100);
      const saleCents=Math.round(cents*(100-deal.percent)/100);
      if(saleCents===cents) return v;
      const {id,title,percent,until,scope}=deal;
      offers.set(id,{id,title,percent,until,scope});
      return {...v,saleCents,dealId:id};
    });
    return {...p,options};
  });
  return {version:version+':'+[...offers.keys()].join(','),items:menu,theme,offers:[...offers.values()]};
}
const adminMenu=data=>({...data,theme:data.theme||defaultTheme,deals:data.deals||[],today:today()});
const initial={version:'21',items:initialItems};
const unavailable='Xidmət müvəqqəti əlçatan deyil. Bir az sonra yenidən cəhd edin.';
module.exports=async function handler(req,res) {
  const reply=(body,code=200)=>{res.statusCode=code;res.end(JSON.stringify(body))};
  res.setHeader('Content-Type','application/json; charset=utf-8');
  res.setHeader('Cache-Control','private, no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  try {
    if(!bootstrap) reject(503,unavailable);
    if(req.method==='GET') return reply(publicMenu((await read('catalog',initial)).data));
    if(req.method!=='POST') reject(405,'Metod dəstəklənmir.');
    if(req.headers.origin!=='https://'+req.headers.host || req.headers['content-type']?.split(';')[0]!=='application/json') reject(403,'İcazə yoxdur.');
    if(Number(req.headers['content-length'])>30000) invalid();
    const body=req.body;
    if(!body || typeof body!=='object') invalid();
    const {action}=body;
    const ip=(req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for']||req.socket.remoteAddress).split(',')[0];
    if(action==='feedback') {
      throttle('note'+ip,5);
      const text=str(body.text,900),name=str(body.name,50,true);
      if(!Number.isInteger(body.stars)||body.stars<1||body.stars>5||text.length<2||body.website) invalid();
      const notes=await read('feedback',{entries:[],recent:{}});
      const now=Date.now(), tag=createHmac('sha256',bootstrap).update(ip).digest('hex');
      for (const [k,time] of Object.entries(notes.data.recent)) if(now-time>60000) delete notes.data.recent[k];
      if(notes.data.recent[tag]) reject(429,'Yeni rəy üçün bir dəqiqə gözləyin.');
      notes.data.recent[tag]=now;
      notes.data.entries.unshift({id:randomUUID(),name,text,stars:body.stars,time:now});
      await save('feedback',notes);
      return reply({ok:true},201);
    }
    const cookie=(req.headers.cookie||'').match(/(?:^|; )__Host-pasam=([a-f0-9]{64})(?:;|$)/)?.[1];
    const session=(token,age)=>res.setHeader('Set-Cookie','__Host-pasam='+token+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+age);
    if(action!=='login' && !cookie) reject(401,'Giriş tələb olunur.');
    if(action==='login'||action==='password') throttle('login'+ip,10);
    const auth=await read('access',{password:bootstrap,sessions:[]});
    const account=auth.data;
    account.sessions=account.sessions.filter(s=>s.expires>Date.now());
    if(action!=='login' && !account.sessions.some(s=>s.hash===digest(cookie))) reject(401,'Yenidən daxil olun.');
    if(action==='login'||action==='password'){
      await verify(body.password,account.password);
      if(action==='password'){
        const fresh=str(body.fresh,128);
        if(fresh.length<12) reject(400,'Yeni şifrə ən azı 12 simvol olmalıdır.');
        const salt=randomBytes(16).toString('hex');
        account.password=salt+'.'+(await derive(fresh,salt,32)).toString('hex');
        account.sessions=[];
      }
      const token=randomBytes(32).toString('hex');
      account.sessions=[...account.sessions.slice(-4),{hash:digest(token),expires:Date.now()+28800000}];
      await save('access',auth);
      session(token,28800);
      return reply({ok:true});
    }
    if(action==='logout'){
      session('',0);
      account.sessions=account.sessions.filter(s=>s.hash!==digest(cookie));
      await save('access',auth);
      return reply({ok:true});
    }
    if(action==='notes'||action==='discard'){
      const notes=await read('feedback',{entries:[],recent:{}});
      if(action==='discard'){
        notes.data.entries=notes.data.entries.filter(e=>e.id!==id(body.id));
        await save('feedback',notes);
      }
      return reply({entries:notes.data.entries});
    }
    if(action==='session') return reply({first:account.password===bootstrap});
    if(action==='catalog') return reply(adminMenu((await read('catalog',initial)).data));
    if(!['create','edit','delete','move','saveDeal','deleteDeal','setTheme'].includes(action)) invalid();
    const catalog=await read('catalog',initial);
    if(catalog.data.version!==body.version) conflict();
    const items=[...catalog.data.items];
    let deals=[...(catalog.data.deals||[])];
    const index=items.findIndex(p=>p.id===body.id);
    let theme=catalog.data.theme||defaultTheme;
    if(action==='setTheme'){
      const value=body.theme;
      const preset=holidayThemes.find(t=>t.id===value?.id);
      if(typeof value?.music!=='boolean' || (value.id!=='off' && !preset)) invalid();
      theme={id:value.id,music:value.id!=='off' && value.music};
      if(value.track!==undefined){
        if(!preset || !holidayMusic.some(t=>t.file===value.track)) invalid();
        if(value.track!==preset.file) theme.track=value.track;
      }
    }else if(action==='saveDeal'||action==='deleteDeal'){
      const i=deals.findIndex(d=>d.id===body.id);
      if(i<0 && (body.id!==undefined || action==='deleteDeal')) conflict();
      if(action==='deleteDeal') deals.splice(i,1);
      else {
        const deal={id:body.id||randomUUID(),...validateDeal(body.deal,items)};
        if(i<0) deals.push(deal);
        else deals[i]=deal;
      }
    } else if(action==='create'){
      items.push(validate({...body.item,id:randomUUID()}));
    } else {
      if(index<0) conflict();
      if(action==='delete'){
        items.splice(index,1);
        deals=deals.filter(d=>d.scope!=='item:'+body.id);
      }
      if(action==='edit') items[index]=validate({...body.item,id:body.id});
      if(action==='move'){
        const target=items.findIndex(p=>p.id===body.target && p.group===items[index].group);
        if(target<0) invalid();
        [items[index],items[target]]=[items[target],items[index]];
      }
    }
    catalog.data={version:randomUUID(),items,deals,theme};
    await save('catalog',catalog);
    return reply(adminMenu(catalog.data));
  } catch(e) {
    if(!e.http) console.error('Menu service:',e.name,e.code);
    reply({error:e.http?e.message:unavailable},e.http||503);
  }
};
