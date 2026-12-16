'use strict';
const $=s=>document.querySelector(s);
const login=$('#login'),desk=$('#desk'),editor=$('#editor'),edit=$('#edit');
let catalog,editing,toastTimer;
for(const input of document.querySelectorAll('input[type=password]')){
  const field=document.createElement('div');
  field.className='password-field';
  const label=input.closest('label');
  label.before(field);
  const toggle=document.createElement('button');
  toggle.type='button';
  input.id=input.form.id+'-'+input.name;
  toggle.setAttribute('aria-controls',input.id);
  toggle.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12Q12-4 22 12Q12 28 2 12Z"/><circle cx="12" cy="12" r="3"/><path class="slash" d="M3 3l18 18"/></svg>';
  field.append(label,toggle);
  function reveal(visible){
    input.type=visible?'text':'password';
    toggle.title=visible?'Şifrəni gizlət':'Şifrəni göstər';
    toggle.setAttribute('aria-label',toggle.title);
  }
  reveal(false);
  toggle.onclick=()=>reveal(input.type==='password');
  input.form.addEventListener('reset',()=>reveal(false));
}
$('#change').addEventListener('close',()=>$('#reset').reset());
function notify(message){
  clearTimeout(toastTimer);
  $('#toast').textContent=message;
  toastTimer=setTimeout(()=>$('#toast').textContent='',3000);
}
function signedOut(){
  document.querySelectorAll('dialog[open]').forEach(d=>d.close());
  stopSample();
  desk.hidden=true;
  login.hidden=false;
  $('#messages').replaceChildren();
  $('#list').replaceChildren();
  $('#deals').replaceChildren();
  catalog=null;
  login.reset();
  $('#reset').reset();
}
async function request(action,fields={}){
  const response=await fetch('/api/menu',action?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...fields})}:{cache:'no-store'});
  if(response.status===401 && action!=='password' && action!=='session') signedOut();
  const data=await response.json();
  if(!response.ok) throw Error(data.error||'Əməliyyat baş tutmadı.');
  return data;
}
async function run(job,button){
  const scope=()=>document.querySelector('dialog[open] [role=alert]')||(desk.hidden?login:desk).querySelector('[role=alert]');
  scope().textContent='';
  if(button) button.disabled=true;
  try {await job()}
  catch(e){
    const error=scope();
    error.textContent=e.message||'Əlaqə xətası.';
    error.scrollIntoView({block:'center'});
  }
  finally{if(button) button.disabled=false}
}
function submit(form,job){
  form.onsubmit=e=>{e.preventDefault();run(()=>job(Object.fromEntries(new FormData(form))),e.submitter)};
}
function showTab(id){
  stopSample();
  for(const [button,section] of [['products','catalog'],['offers-tab','offers-panel'],['themes-tab','themes-panel'],['reviews','inbox']]){
    $('#'+section).hidden=section!==id;
    $('#'+button).setAttribute('aria-pressed',section===id);
  }
}
function showMenu(){
  showTab('catalog');
  draw();
}
async function enter(){
  const session=await request('session');
  catalog=await request('catalog');
  $('#first').hidden=!session.first;
  login.hidden=true;
  desk.hidden=false;
  showMenu();
}
submit(login,async fields=>{
  await request('login',fields);
  login.reset();
  await enter();
});
$('#logout').onclick=()=>run(async()=>{await request('logout');signedOut()});
$('#password').onclick=()=>{$('#reset').reset();$('#change').showModal()};
submit($('#reset'),async ({password,fresh,repeat})=>{
  if(fresh!==repeat) throw Error('Şifrələr eyni deyil.');
  await request('password',{password,fresh});
  $('#reset').reset();
  $('#change').close();
  $('#first').hidden=true;
  notify('Şifrə dəyişdirildi');
});
for(const b of document.querySelectorAll('[data-close]')) b.onclick=()=>b.closest('dialog').close();
for(const {title,key} of categories){
  $('#category').add(new Option(title,key));
  editor.elements.group.add(new Option(title,key));
}
const node=(tag,text='',cls='')=>{
  const el=document.createElement(tag);
  el.textContent=text;
  el.className=cls;
  return el;
};
function button(text,job,cls=''){
  const b=node('button',text,cls);
  b.type='button';
  b.onclick=()=>run(job,b);
  return b;
}
const blocked=p=>p.blocked||p.options.every(v=>v.blocked);
const price=v=>v.price===null?'—':v.price.toFixed(2)+' ₼';
async function commit(action,fields){
  catalog=await request(action,{...fields,version:catalog.version});
  try { localStorage.setItem('pasam-menu-version',catalog.version) } catch { /* Private browsing */ }
  if(action==='setTheme'){
    drawThemes();
    notify(catalog.theme.id==='off'?'Bayram mövzusu söndürüldü':'Mövzu yeniləndi');
    return;
  }
  if(action==='saveDeal'||action==='deleteDeal'){
    $('#discount').close();
    drawDeals();
    notify('Endirimlər yeniləndi');
    return;
  }
  edit.close();
  draw();
  notify('Menyu yeniləndi');
}
function draw(){
  const list=$('#list');
  list.replaceChildren();
  const group=$('#category').value, stock=$('#stock').value;
  const term=$('#search').value.trim().toLocaleLowerCase('az');
  let count=0;
  for(const {key,title} of categories){
    if(group&&group!==key) continue;
    const rows=catalog.items.filter(p=>p.group===key);
    const section=node('section','','box');
    rows.forEach((p,i)=>{
      if(term&&!p.name.toLocaleLowerCase('az').includes(term)) return;
      const off=blocked(p);
      if(stock&&off!==(stock==='blocked')) return;
      if(!section.childElementCount) section.append(node('h2',title));
      count++;
      const row=node('article','','product');
      const label=node('div');
      label.append(node('strong',p.name+(p.weight?' · '+p.weight+' qr':'')));
      const costs=p.options.map(v=>(v.label?v.label+' ':'')+price(v)+(v.blocked?' (blok)':'')).join('  /  ');
      label.append(node('small',costs));
      const tools=node('div','','tools');
      if(!term&&!stock){
        for(const step of [-1,1]){
          const b=button(step===-1?'↑':'↓',()=>commit('move',{id:p.id,target:rows[i+step].id}),'move');
          b.title=step===-1?'Yuxarı':'Aşağı';
          b.disabled=!rows[i+step];
          tools.append(b);
        }
      }
      const toggle=button(off?'Bloku aç':'Blokla',()=>{
        if(off&&p.options.every(v=>v.blocked)){openEditor(p);return}
        return commit('edit',{id:p.id,item:{...p,blocked:!p.blocked}});
      },off?'danger':'');
      tools.append(toggle,button('Düzəlt',()=>openEditor(p),'edit'));
      row.append(label,tools);
      if(off) row.classList.add('off');
      section.append(row);
    });
    if(section.childElementCount) list.append(section);
  }
  $('#count').textContent=count;
  if(!count) list.append(node('p','Məhsul tapılmadı.'));
}
for(const selector of ['#search','#category','#stock']) $(selector).oninput=draw;
$('#products').onclick=()=>run(async()=>{catalog=await request('catalog');showMenu()});
function addVariant(v={id:crypto.randomUUID(),label:'',price:null}){
  const line=node('div','','variant');
  line.dataset.id=v.id;
  line.innerHTML='<label>Seçim adı<input maxlength="50" placeholder="Məs. Orta"></label><label>Qiymət ₼<input type="number" step="0.01" min="0.01" max="99999.99" inputmode="decimal"></label><label class="check"><input type="checkbox"> Blok</label>';
  const [name,price,block]=line.querySelectorAll('input');
  name.value=v.label;
  price.value=v.price??'';
  block.checked=!!v.blocked;
  block.onchange=()=>price.required=!block.checked;
  block.onchange();
  const remove=button('×',()=>{line.remove();optionRules()});
  remove.setAttribute('aria-label','Seçimi sil');
  line.append(remove);
  $('#variants').append(line);
  optionRules();
}
function optionRules(){
  const lines=$('#variants').children;
  for(const line of lines){
    line.querySelector('input').required=lines.length>1;
    line.querySelector('button').disabled=lines.length===1;
  }
  $('#add-option').disabled=lines.length>=20;
}
function addFood([count,food]=[1,'']){
  const line=node('div','','food');
  line.innerHTML='<label>Ədəd<input type="number" min="1" max="999" required></label><label>Məhsul<input required maxlength="100"></label>';
  const [qty,name]=line.querySelectorAll('input');
  qty.value=count;
  name.value=food;
  const remove=button('×',()=>line.remove());
  remove.setAttribute('aria-label','Tərkibdən sil');
  line.append(remove);
  $('#foods').append(line);
}
$('#add-food').onclick=()=>addFood();
$('#add-option').onclick=()=>addVariant();
function openEditor(p){
  editing=p;
  editor.reset();
  editor.querySelector('[role=alert]').textContent='';
  $('#heading').textContent=p?'Məhsulu düzəlt':'Yeni məhsul';
  $('#delete').hidden=!p;
  const fields=editor.elements;
  fields.group.value=p?.group||$('#category').value||categories[0].key;
  fields.namedItem('name').value=p?.name||'';
  fields.weight.value=p?.weight||'';
  fields.details.value=p?.details||'';
  fields.blocked.checked=!!p?.blocked;
  $('#variants').replaceChildren();
  $('#foods').replaceChildren();
  if(p){p.options.forEach(addVariant);p.contents.forEach(addFood)}
  else addVariant();
  edit.showModal();
  edit.scrollTop=0;
}
$('#new').onclick=()=>openEditor();
$('#delete').onclick=()=>{if(confirm('“'+editing.name+'” menyudan silinsin?'))run(()=>commit('delete',{id:editing.id}),$('#delete'))};
submit(editor,async fields=>{
  const options=Array.from($('#variants').children,line=>{
    const [name,cost,block]=line.querySelectorAll('input');
    return {id:line.dataset.id,label:name.value.trim(),price:cost.value?Number(cost.value):null,blocked:block.checked};
  });
  if(new Set(options.map(o=>o.label)).size!==options.length) throw Error('Seçim adları fərqli olmalıdır.');
  const contents=Array.from($('#foods').children,line=>{
    const [qty,name]=line.querySelectorAll('input');
    return [Number(qty.value),name.value];
  });
  const item={...fields,weight:Number(fields.weight),blocked:!!fields.blocked,options,contents};
  if(!editing||editing.group!==item.group){
    $('#category').value=item.group;
    $('#stock').value=$('#search').value='';
  }
  await commit(editing?'edit':'create',{id:editing?.id,item});
});
function messages({entries}){
  const list=$('#messages');
  list.replaceChildren();
  if(!entries.length) list.append(node('p','Hələ rəy yoxdur.','box'));
  for(const note of entries){
    const article=node('article','','box');
    const top=node('div','','bar');
    top.append(node('strong',note.name||'Qonaq'),node('b','★'.repeat(note.stars)));
    const date=new Date(note.time).toLocaleString('az-AZ',{timeZone:'Asia/Baku'});
    const remove=button('Sil',async()=>{
      if(confirm('Rəy silinsin?')) messages(await request('discard',{id:note.id}));
    },'danger');
    article.append(top,node('small',date),node('p',note.text),remove);
    list.append(article);
  }
}
$('#reviews').onclick=$('#refresh').onclick=()=>run(async()=>{
  const data=await request('notes');
  showTab('inbox');
  messages(data);
});
window.addEventListener('pageshow',e=>{if(e.persisted) location.reload()});
enter().catch(()=>{desk.hidden=true;login.hidden=false;login.querySelector('[role=alert]').textContent=''});

const holidays=holidayThemes.map(({title,from,until})=>[title,from,until]);
const dealForm=$('#deal-form'),holiday=$('#holiday');
const fields=dealForm.elements;
let editingDeal;
for(const [name] of holidays) holiday.add(new Option(name,name));
const dateText=value=>value.split('-').reverse().join('.');
function scopeText(scope) {
  if(scope==='all') return 'Bütün menyu';
  return categories.find(c=>'group:'+c.key===scope)?.title ||
    catalog.items.find(i=>'item:'+i.id===scope)?.name || '';
}
function drawDeals(){
  const list=$('#deals');
  list.replaceChildren();
  if(!catalog.deals.length) {
    const empty=node('div','','box empty-deals');
    empty.append(node('strong','Hələ endirim yoxdur'),node('p','Yeni il, Novruz və digər bayramlar üçün endirim planlaşdırın.'));
    list.append(empty);
  }
  for(const deal of [...catalog.deals].sort((a,b)=>b.from.localeCompare(a.from))){
    const card=node('article','','box deal-card');
    const status=!deal.enabled?'Dayandırılıb':deal.from>catalog.today?'Planlaşdırılıb':deal.until<catalog.today?'Bitib':'Aktiv';
    const info=node('div');
    info.append(node('small',status,status==='Aktiv'?'live':''),node('h2',deal.title),
      node('p',scopeText(deal.scope)),node('p',dateText(deal.from)+' – '+dateText(deal.until)));
    const tools=node('div','','tools');
    tools.append(button('Düzəlt',()=>editDeal(deal),'edit'),
      button(deal.enabled?'Dayandır':'Aktivləşdir',()=>commit('saveDeal',{id:deal.id,deal:{...deal,enabled:!deal.enabled}})),
      button('Sil',()=>{if(confirm('“'+deal.title+'” endirimi silinsin?'))return commit('deleteDeal',{id:deal.id})},'danger'));
    card.append(node('b','−'+deal.percent+'%'),info,tools);
    list.append(card);
  }
}
$('#offers-tab').onclick=()=>run(async()=>{
  catalog=await request('catalog');
  showTab('offers-panel');
  drawDeals();
});
function preview(){
  fields.until.min=fields.from.value||'2000-01-01';
  const percent=Number(fields.percent.value), scope=fields.scope.value;
  const sample=catalog.items.find(p=>!blocked(p)&&(scope==='all'||scope==='group:'+p.group||scope==='item:'+p.id));
  const option=sample?.options.find(v=>!v.blocked && v.price!==null);
  const out=$('#theme-preview');
  out.hidden=!option||!Number.isInteger(percent)||percent<1||percent>100;
  if(!out.hidden){
    const cents=Math.round(option.price*100);
    const reduced=Math.round(cents*(100-percent)/100)/100;
    out.replaceChildren(node('span',sample.name+(option.label?' · '+option.label:'')),node('b',price(option)+' → '+reduced.toFixed(2)+' ₼'));
  }
}
function editDeal(deal){
  editingDeal=deal;
  dealForm.reset();
  dealForm.querySelector('[role=alert]').textContent='';
  $('#deal-heading').textContent=deal?'Endirimi düzəlt':'Yeni endirim';
  $('#date-note').hidden=true;
  fields.scope.replaceChildren(new Option('Bütün menyu','all'));
  const groups=document.createElement('optgroup');
  groups.label='Kateqoriyalar';
  for(const c of categories) groups.append(new Option(c.title,'group:'+c.key));
  fields.scope.append(groups);
  for(const c of categories){
    const items=document.createElement('optgroup');
    items.label=c.title+' · Məhsullar';
    for(const p of catalog.items.filter(p=>p.group===c.key)) items.append(new Option(p.name+(p.weight?' · '+p.weight+' qr':''),'item:'+p.id));
    fields.scope.append(items);
  }
  if(deal){
    holiday.value=holidays.some(([name])=>name===deal.title)?deal.title:'';
    for(const name of ['title','from','until','percent','scope']) fields.namedItem(name).value=deal[name];
  }
  fields.enabled.checked=deal?.enabled??true;
  preview();
  $('#discount').showModal();
  $('#discount').scrollTop=0;
}
holiday.onchange=()=>{
  const [name,start,end=start]=holidays.find(([label])=>label===holiday.value)||[''];
  fields.namedItem('title').value=name;
  let year=Number(catalog.today.slice(0,4));
  if(end && year+'-'+end<catalog.today) year++;
  fields.from.value=start?year+'-'+start:'';
  fields.until.value=end?year+'-'+end:'';
  const help=$('#date-note');
  help.hidden=!name||Boolean(start && start!=='03-20');
  help.textContent=start?'20–24 mart təklif olunan aralıqdır. Tarixləri rəsmi təqvimlə yoxlayın.':'Tarix hər il dəyişir. Rəsmi təqvimə uyğun günləri seçin.';
  preview();
};
dealForm.oninput=preview;
$('#new-deal').onclick=()=>editDeal();
submit(dealForm,async values=>{
  const deal={...values,percent:Number(values.percent),enabled:fields.enabled.checked};
  if(!deal.title.trim()) throw Error('Kampaniyanın adını yazın.');
  await commit('saveDeal',{id:editingDeal?.id,deal});
});

const sample=$('#sample'),themePreview=$('#theme-preview'),music=$('#theme-music');
let sampleButton;
function stopSample(){
  sample.pause();
  if(sampleButton) sampleButton.textContent='▷ Dinlə';
  sampleButton=null;
}
sample.onended=stopSample;
sample.onerror=()=>{stopSample();notify('Musiqini yükləmək mümkün olmadı.')};
function listen(file,control){
  const same=sampleButton===control;
  stopSample();
  if(same) return;
  sampleButton=control;
  control.textContent='Ⅱ Dayandır';
  sample.src='/assets/'+file+'.mp3?v=2';
  sample.volume=0.5;
  return sample.play().catch(e=>{
    if(e.name!=='AbortError'){stopSample();notify('Musiqini açmaq mümkün olmadı.')}
  });
}
function showPreview(theme){
  $('#preview-title').textContent=theme.title;
  themePreview.querySelector('iframe').src='/?previewTheme='+theme.id;
  themePreview.showModal();
}
themePreview.onclose=()=>themePreview.querySelector('iframe').removeAttribute('src');
function applyTheme(id,withMusic,track){
  stopSample();
  return commit('setTheme',{theme:{id,music:withMusic,track}});
}
function drawThemes(){
  stopSample();
  const selected=catalog.theme;
  const active=holidayThemes.find(t=>t.id===selected.id);
  $('#active-theme').textContent=active?.title||'Adi görünüş';
  music.checked=selected.music;
  music.disabled=$('#theme-off').disabled=!active;
  const list=$('#theme-list');
  list.replaceChildren();
  for(const theme of holidayThemes){
    const current=theme===active;
    const card=node('article','','box theme-card');
    card.dataset.season=theme.style;
    card.dataset.holiday=theme.id;
    const cover=button('',()=>showPreview(theme),'swatch');
    cover.setAttribute('aria-label',theme.title+' · Ön baxış');
    cover.append(node('span','','season-art'),node('span','Ön baxış','look'));
    const row=node('div','','sample-row');
    const track=node('select');
    track.setAttribute('aria-label',theme.title+' · Musiqi');
    const saved=current && selected.track || theme.file;
    track.add(new Option(theme.song+' · Tövsiyə',theme.file));
    for(const choice of holidayMusic){
      if(choice.file!==theme.file) track.add(new Option(choice.song,choice.file));
    }
    track.value=saved;
    const listenButton=button('▷ Dinlə',()=>listen(track.value,listenButton));
    row.append(track,listenButton);
    const action=button('',()=>applyTheme(theme.id,active?selected.music:true,track.value));
    function updateAction(){
      const same=current && saved===track.value;
      action.disabled=same;
      action.className=same?'selected':'primary';
      action.textContent=same?'✓ Aktivdir':current?'Musiqini tətbiq et':'Aktivləşdir';
    }
    track.onchange=()=>{stopSample();updateAction()};
    updateAction();
    card.append(cover,node('h2',theme.title),row,action);
    list.append(card);
  }
}
$('#themes-tab').onclick=()=>run(async()=>{
  catalog=await request('catalog');
  showTab('themes-panel');
  drawThemes();
});
$('#theme-off').onclick=()=>run(async()=>{
  $('#theme-off').disabled=true;
  try {await applyTheme('off',false)}
  finally {$('#theme-off').disabled=catalog?.theme.id==='off'}
});
music.onchange=()=>run(async()=>{
  try {await applyTheme(catalog.theme.id,music.checked,catalog.theme.track)}
  finally {music.checked=!!catalog?.theme.music}
},music);
