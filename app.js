const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);
// A fresh visit always starts on the landing page.
history.scrollRestoration = 'manual';
if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
window.addEventListener('pageshow', () => window.scrollTo(0, 0));
const priceText = cents => '₼' + (cents / 100).toFixed(2);
const branch = {name:'Masazır', address:'Masazır qəsəbəsi, Qurtuluş 93 yaşayış kompleksi', phone:'+994 51 515 52 75'};
const whatsapp = message => 'https://wa.me/994773413525?text=' + encodeURIComponent(message);
function showLocation({name, phone, address}) {
  $$('[data-city]').forEach(node => node.textContent = name);
  $$('[data-address]').forEach(node => node.textContent = address);
  $$('[data-phone] span').forEach(node => node.textContent = phone);
  $$('[data-phone]').forEach(link => link.href = 'tel:' + phone.replaceAll(' ', ''));
  $$('[data-chat]').forEach(node => node.href = whatsapp(`Salam! ${name} filialından sifariş vermək istəyirəm.`));
  const search = encodeURIComponent('Paşam Dönər, ' + address);
  $$('[data-map]').forEach(node => node.href = 'https://www.google.com/maps/search/?api=1&query=' + search);
}
showLocation(branch);
const share = $('#share');
share.hidden = !navigator.share && !navigator.clipboard?.writeText;
let shareTimeout;
share.onclick = async () => {
  const url = location.href.split('#')[0];
  const status = $('#share-status');
  clearTimeout(shareTimeout);
  status.textContent = '';
  if (navigator.share) {
    try {
      await navigator.share({title:document.title, url});
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    status.textContent = 'Link kopyalandı';
  } catch {
    status.textContent = 'Linki brauzerdən kopyalayın';
  }
  shareTimeout = setTimeout(() => status.textContent = '', 3000);
};
$$('dialog').forEach(dialog => {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.onclick = event => {
    const r = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom)) dialog.close();
  };
});

const html = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const groups = categories.map(g=>({...g,products:[]}));
const ordered = [0,1,4,2,3,5,7,6,8].map(i => groups[i]);
function buildProducts(items,offers=[]) {
  const banner=$('#promotions');
  banner.hidden=!offers.length;
  banner.replaceChildren();
  for(const offer of offers){
    const line=document.createElement('div');
    const title=document.createElement('b');
    title.textContent=offer.title+' · '+offer.percent+'% endirim';
    const scope=categories.find(c=>'group:'+c.key===offer.scope)?.title
      ||items.find(i=>'item:'+i.id===offer.scope)?.name||'Bütün menyu';
    const description=document.createElement('span');
    description.textContent=scope+' · '+offer.until.split('-').reverse().join('.')+' daxil olmaqla';
    line.append(title,description);
    banner.append(line);
  }
  groups.forEach(({key},category)=>{
    const products=[];
    const rows=items.filter(p=>p.group===key);
    if(key==='burger') rows.sort((a,b)=>Number(!!a.contents.length)-Number(!!b.contents.length));
    let firstSet=true;
    for(const row of rows){
      const isSet=row.contents.length>0;
      const title=row.name+(row.weight&&!row.options[0].label?' '+row.weight+' qr':'');
      const choices=row.options.map((v,i)=>{
        const option=v.label+(row.weight&&v.label&&i===0?' ('+row.weight+' qr)':'');
        const contents=isSet?row.contents.map(([n,food])=>[n,food==='Dönər'&&v.label?v.label:food]):null;
        const label=option?title+' — '+option:title;
        const product={category,item:products.length,uid:row.id+'/'+v.id,title,label,name:label,
          size:key==='pizza'?option:null,cents:v.price===null?null:v.saleCents??Math.round(v.price*100),
          regular:v.price===null?null:Math.round(v.price*100),deal:offers.find(o=>o.id===v.dealId),
          unavailable:row.blocked||v.blocked||v.price===null,variantOnly:true,contents,
          ingredients:row.details || (key==='burger'&&isSet ? contents.map(([,food])=>food).join(', '):'')};
        if(i && ['chicken','meat'].includes(key)) product.ingredients=product.ingredients.replace(/ \d+ qr/g,'');
        products.push(product);
        return [option,product.item];
      });
      const chosen=products[(choices.find(([,j])=>!products[j].unavailable)||choices[0])[1]];
      chosen.variantOnly=false;
      if(choices.length>1) for(const [,j] of choices) products[j].variants=choices;
      if(key==='burger'&&isSet&&firstSet){chosen.sectionTitle='Burger setlər';firstSet=false}
    }
    groups[category].products=products;
  });
}
const getProduct = row => groups[row.category]?.products[row.item];

const icons = {
  sets:'M3 37q2-12 15-12t15 12ZM3 42q3-3 7 0t8 0 8 0 7 0M4 47h28l-3 6H7ZM37 29l2 21h17l3-21ZM39 29l-4-15 5-1 3 15 1-20h5v19l5-17 5 2-5 17M11 23l-1-9h20l-1 12M8 14h24M20 14l2-8h7',
  chicken:'M5 34Q2 22 16 19l28-7q13-3 15 10L5 37ZM6 42l7 2 6-5 9 1 5-5 8 2 6-5 10-1M7 49l50-13q2 8-10 11l-28 7Q9 56 7 49ZM20 20l7 6m4-9 7 6m4-9 7 6',
  meat:'M11 14l39 37M13 7l42 41M10 20l32 36M17 25l-6 5 23 25 8 1M43 36Q60 21 55 13q-2-4-6-3Q45 3 39 9q-8-4-11 3l-6 3M32 18l5-3 4 4 6-3m-7 9 7-3',
  pizza:'M8 55Q8 24 20 6q26 3 38 26ZM18 13q22 2 33 22M24 26a4 4 0 1 0 8 0 4 4 0 1 0-8 0M15 40a4 4 0 1 0 8 0 4 4 0 1 0-8 0M36 34a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  pide:'M5 49Q12 15 59 11 47 50 5 49ZM11 45Q21 22 52 16 37 41 11 45ZM22 30l5 7m2-12 5 7m3-11 4 5',
  burger:'M7 27C7 5 57 5 57 27ZM7 33q4-4 8 0t9 0 9 0 9 0 8 0 7 0M8 39h48a3 3 0 0 1 0 6H8a3 3 0 0 1 0-6ZM8 49h48q-1 7-10 7H18Q9 56 8 49ZM20 20l2-1m8-2 2 1m9 2 2 1',
  lahmacun:'M6 32a26 23 0 1 0 52 0 26 23 0 1 0-52 0M11 32a21 18 0 1 0 42 0 21 18 0 1 0-42 0M19 28l5-3m14 9 4 2M28 42l4-3m8-16 3 2m-14-5 3 2M18 37l3-2m8-4 2 2',
  soup:'M5 30q27 9 54 0-4 21-27 21T5 30ZM5 30q3-9 45-5l9 5M20 54h24M18 20q5-4 0-8l1-5m12 12q5-4 0-8l1-5m11 14q5-4 0-8l1-5',
  drinks:'M13 22h38l-5 35H18ZM10 17h44v5H10ZM32 17l4-10 11-3M17 32h31M28 38l9 2-2 8-9-2Z'
};
function renderMenu() {
  const nav = $('#categories');
  nav.innerHTML = ordered.map(({key,title}) =>
    `<a href="#menu/${key}"><svg aria-hidden="true" viewBox="0 0 64 64"><path d="${icons[key]}"/></svg>${title}</a>`).join('');
  function fillGrid() {
    $('#grid').innerHTML = ordered.map(group => `
    <section id="menu/${group.key}" aria-labelledby="heading-${group.key}">
      <h2 id="heading-${group.key}">${group.title}</h2>
      <div class="products">${productCards(group)}</div>
    </section>`).join('');

    return [...$$('#grid section')];
  }
  let sections = fillGrid();
  const links = [...nav.children];
  const home = $('#home');
  const menuPage = $('#menu');
  let active;
  function followScroll() {
    if (menuPage.hidden) return;
    const edge = nav.offsetHeight + 20;
    const index = sections.reduce((current, section, i) =>
      section.getBoundingClientRect().top <= edge ? i : current, 0);
    const atBottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const link = links[atBottom ? links.length - 1 : index];
    if (link === active) return;
    active?.removeAttribute('aria-current');
    active = link;
    link.setAttribute('aria-current','location');
    nav.scrollLeft = link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2;
  }
  function showPage() {
    const target = location.hash.slice(1);
    const category = sections.find(section => section.id === target);
    const inMenu = target === 'menu' || Boolean(category);
    if (inMenu !== home.hidden) {
      $$('dialog[open]').forEach(dialog => dialog.close());
      $$('.variant .options:not([hidden])').forEach(list => closePicker(list.parentElement));
      home.hidden = inMenu;
      menuPage.hidden = !inMenu;
      document.title = inMenu ? 'Paşam Dönər | Menyu və sifariş' : 'Paşam Dönər | Masazır';
      (inMenu ? menuPage : home).focus({preventScroll:true});
    }
    if (category) category.scrollIntoView();
    else if (target === 'haqqimizda') $('#haqqimizda').scrollIntoView();
    else window.scrollTo(0, 0);
    followScroll();
  }
  redraw = () => {
    sections=fillGrid();
    followScroll();
  };
  window.addEventListener('hashchange', showPage);
  window.addEventListener('scroll', followScroll, {passive:true});
  window.addEventListener('resize', () => {
    active?.removeAttribute('aria-current');
    active = null;
    followScroll();
  });
}

function variantPicker(p, title, selected = p.item, scope = 'card') {
  if (!p.variants) return '';
  const name = `${scope}-${p.category}-${p.item}`;
  const selectedLabel = p.variants.find(([,id]) => id === selected)[0];
  return `<div class="variant">
    <button type="button" class="choice" aria-haspopup="listbox" aria-controls="${name}" aria-expanded="false">
      <span>${html(selectedLabel)}</span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 8 5 5 5-5"/></svg>
    </button>
    <div class="options" role="listbox" id="${name}" aria-label="${html(title)} — seçim" hidden>
      ${p.variants.map(([label,id]) => {
        const blocked = groups[p.category].products[id].unavailable;
        return `<button type="button" role="option" tabindex="-1" data-value="${id}" aria-selected="${id===selected}" ${blocked ? 'disabled aria-disabled="true"' : ''}>
          <span>${html(label)}</span>
          ${blocked ? '<small>Mövcud deyil</small>' : '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8 3.4 3.4L13 5"/></svg>'}
        </button>`;
      }).join('')}
    </div>
  </div>`;
}

function closePicker(picker, restore = false) {
  const trigger = picker.querySelector('.choice');
  picker.querySelector('.options').hidden = true;
  trigger.setAttribute('aria-expanded', 'false');
  if (restore) trigger.focus({preventScroll:true});
}
function openPicker(picker) {
  const list = picker.querySelector('.options');
  const trigger = picker.querySelector('.choice');
  list.hidden = false;
  const bounds = trigger.getBoundingClientRect();
  const dialog = picker.closest('dialog')?.getBoundingClientRect();
  const footer = $('.floating');
  const bottom = dialog?.bottom ?? (footer.hidden ? innerHeight : footer.getBoundingClientRect().top);
  const below = bottom - bounds.bottom;
  picker.classList.toggle('above', below < list.offsetHeight + 10 && bounds.top - (dialog?.top ?? $('#categories').offsetHeight) > below);
  trigger.setAttribute('aria-expanded', 'true');
  list.querySelector('[aria-selected=true]').focus({preventScroll:true});
}
function setPicker(picker, value) {
  const selected = picker.querySelector(`[data-value="${value}"]`);
  picker.querySelector('[aria-selected=true]').setAttribute('aria-selected','false');
  selected.setAttribute('aria-selected','true');
  picker.querySelector('.choice span').textContent = selected.textContent.trim();
}
document.addEventListener('click', e => {
  const picker = e.target.closest('.variant');
  if (!picker) return;
  if (e.target.closest('.choice')) {
    if (picker.querySelector('.options').hidden) openPicker(picker);
    else closePicker(picker);
    return;
  }
  const option = e.target.closest('[role=option]');
  if (!option || option.disabled) return;
  setPicker(picker,option.dataset.value);
  closePicker(picker,true);
  picker.dispatchEvent(new CustomEvent('variantchange',{bubbles:true,detail:option.dataset.value}));
});
function dismissPickers(event) {
  document.querySelectorAll('.options:not([hidden])').forEach(list => {
    if (!list.parentElement.contains(event.target)) closePicker(list.parentElement);
  });
}
document.addEventListener('pointerdown', dismissPickers);
document.addEventListener('focusin', dismissPickers);
document.addEventListener('keydown', e => {
  const picker = e.target.closest('.variant');
  if (!picker) return;
  const list = picker.querySelector('.options');
  if (e.key === 'Escape' && !list.hidden) {
    e.preventDefault();
    closePicker(picker,true);
  }
  if (!['ArrowDown','ArrowUp','Home','End'].includes(e.key)) return;
  e.preventDefault();
  if (list.hidden) return openPicker(picker);
  const options = [...list.querySelectorAll('[role=option]:enabled')];
  const index = options.indexOf(e.target);
  const next = e.key === 'Home' ? 0 : e.key === 'End' ? options.length-1 : index + (e.key === 'ArrowUp' ? -1 : 1);
  options[(next+options.length)%options.length].focus({preventScroll:true});
});

function removeButton(label, hidden = false) {
  return `<button type="button" class="remove-item" data-step="remove" aria-label="Sil — ${html(label)}" ${hidden ? 'hidden' : ''}>
    <svg aria-hidden="true"><use href="#trash"/></svg>Sil
  </button>`;
}

function offerPrice(p) {
  return (p.deal?'<del>'+priceText(p.regular)+'</del> ':'')+priceText(p.cents);
}
function productCards(group) {
  return group.products.filter(p => !p.variantOnly).map(p => {
    if (p.unavailable) return `
      <article class="product unavailable" data-category="${p.category}" data-item="${p.item}" aria-disabled="true">
        <div><h3>${html(p.title)}</h3><strong>${p.cents==null?'':priceText(p.cents)}</strong></div>
        <span class="stock-status">
          <svg aria-hidden="true" viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/></svg>
          Mövcud deyil
        </span>
      </article>`;
    const title = html(p.variants ? p.title : p.label);
    const portioned = p.ingredients && p.variants;
    const separatePrice = p.ingredients && !portioned;
    const price = `<strong>${offerPrice(p)}</strong>`;
    return `
    ${p.sectionTitle ? `<h2 class="subheading">${p.sectionTitle}</h2>` : ''}
    <article class="product${portioned ? ' portioned' : separatePrice ? ' with-ingredients' : ''}" data-category="${p.category}" data-item="${p.item}">
      <button class="open" aria-haspopup="dialog">
        <h3>${title.replace(/(\d+) qr$/, '<span class="weight">$1 qr</span>')}</h3>
        ${p.ingredients ? `<span class="ingredients">${html(p.ingredients)}</span>` : ''}
        ${separatePrice ? '' : price}
      </button>
      ${separatePrice ? price : ''}
      ${variantPicker(p,title)}
      <div class="stepper">
        <button data-step="-1" aria-label="${title} sayını azalt" disabled>−</button>
        <b aria-live="polite">0</b>
        <button data-step="1" aria-label="${title} sayını artır">+</button>
        ${removeButton(p.label, true)}
      </div>
    </article>`;
  }).join('');
}
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
function highlightChange(element) {
  if (reducedMotion.matches || !element.animate) return;
  element.getAnimations().forEach(animation => animation.cancel());
  element.animate([{transform:'scale(1)'},{transform:'scale(1.08)'},{transform:'scale(1)'}],
    {duration:170,easing:'ease-out'});
}
function chooseVariant(card, value) {
  card.dataset.item = value;
  const price = card.querySelector('strong');
  const product = getProduct(card.dataset);
  const ingredients = card.querySelector('.ingredients');
  if (ingredients) ingredients.textContent = product.ingredients;
  if (price.innerHTML !== offerPrice(product)) {
    price.innerHTML = offerPrice(product);
    highlightChange(price);
  }
  syncCard(card);
  return product;
}
$('#grid').addEventListener('variantchange', event => {
  chooseVariant(event.target.closest('.product'),event.detail);
});

function syncCard(card) {
  const product = getProduct(card.dataset);
  if (product.unavailable) return;
  const quantity = cart.find(row => getProduct(row) === product)?.quantity ?? 0;
  const stepper = card.querySelector('.stepper');
  const value = stepper.querySelector('b');
  const remove = stepper.querySelector('.remove-item');
  if (quantity) remove.setAttribute('aria-label', 'Sil — ' + product.label);
  if (value.textContent === String(quantity)) return;
  remove.hidden = !quantity;
  stepper.querySelector('[data-step="-1"]').disabled = quantity === 0;
  value.textContent = quantity;
}

$('#detail-options').addEventListener('variantchange', event => event.currentTarget.onvariant(event.detail));
function detail(card) {
  const dialog = $('#product');
  const p = getProduct(card.dataset);
  const options = $('#detail-options');
  const first = card.querySelector('.variant [data-value]');
  options.innerHTML = first ? variantPicker(groups[p.category].products[first.dataset.value], card.querySelector('h3').textContent, p.item, 'detail') : '';
  options.onvariant = value => {
    setPicker(card.querySelector('.variant'), value);
    showProduct(chooseVariant(card, value));
  };
  showProduct(p);
  $('#buy').onclick = () => { changeQuantity(getProduct(card.dataset), 1); dialog.close(); };
  dialog.showModal();
  dialog.scrollTop = 0;
}
function showProduct(p) {
  const pizza = p.category === 2;
  $('#description-title').textContent = p.contents ? 'Setə daxildir' : p.ingredients ? 'Tərkibi' : pizza ? 'Ölçü' : 'Təsvir';
  $('#product-name').textContent = p.label;
  $('#product-price').textContent = priceText(p.cents);
  $('#unit-price').innerHTML = offerPrice(p);
  $('#product-group').textContent = groups[p.category].title;
  const description = $('#description');
  if (p.contents) {
    const list = document.createElement('ul');
    for (const [count, food] of p.contents) {
      const row = document.createElement('li');
      const quantity = document.createElement('b');
      quantity.textContent = count + ' ×';
      row.append(quantity, food);
      list.append(row);
    }
    description.replaceChildren(list);
    if(p.ingredients && p.ingredients!==p.contents.map(([,food])=>food).join(', ')) description.prepend(p.ingredients);
    return;
  }
  description.textContent = p.ingredients || p.size || p.name + ' — 1 ' + (p.category === 8 ? 'ədəd' : 'porsiya') + '.';
}
$('#grid').onclick = e => {
  const card = e.target.closest('.product');
  if (!card) return;
  const p = getProduct(card.dataset);
  if (e.target.closest('.open')) return detail(card);
  const step = e.target.closest('[data-step]');
  if (!step) return;
  changeQuantity(p, step.dataset.step);
  if (e.detail === 0 && (step.disabled || step.hidden)) card.querySelector('[data-step="1"]').focus({preventScroll:true});
};
// Orders last only for the current page. Clear baskets saved by earlier versions.
const cart = [];
try {
  for (const key of ['pasham-cart', 'pasham-cart-v2', 'pasham-cart-v3']) localStorage.removeItem(key);
} catch { /* Storage may be disabled. */ }
const total = () => cart.reduce((sum,row) => sum + getProduct(row).cents * row.quantity, 0);
function changeQuantity(product, step) {
  if (product.unavailable) return;
  const delta = Number(step);
  const row = cart.find(r => getProduct(r) === product);
  if (row) {
    row.quantity = step === 'remove' ? 0 : row.quantity + delta;
    if (row.quantity <= 0) cart.splice(cart.indexOf(row),1);
  } else if (delta > 0) {
    cart.push({category:product.category,item:product.item,quantity:delta});
  }
  updateCart();
  highlightChange($('#count'));
}
function savings(){
  return cart.reduce((sum,row)=>{
    const p=getProduct(row);
    return sum+(p.regular-p.cents)*row.quantity;
  },0);
}
function updateCart() {
  const saved=savings();
  $('#savings').hidden=!saved;
  $('#savings').textContent='Qənaətiniz '+priceText(saved);
  $('.floating').hidden = !cart.length;
  $('#count').textContent = cart.reduce((sum,r) => sum+r.quantity,0);
  $('#subtotal').textContent = $('#total strong').textContent = priceText(total());
  $$('#grid .product').forEach(syncCard);
  $('#checkout').hidden = !cart.length;
  $('#items').innerHTML = cart.map((row, index) => {
    const product = getProduct(row);
    const {label,cents} = product;
    return `<article><div class="item-copy"><b>${html(label)}</b><small>${offerPrice(product)} × ${row.quantity}</small>${product.deal?`<small>${html(product.deal.title)} · −${product.deal.percent}%</small>`:""}</div>
      <strong>${priceText(cents*row.quantity)}</strong>
      <div class="qty" data-index="${index}">
        ${removeButton(label)}
        <button data-step="-1" aria-label="${html(label)} sayını azalt">−</button>${row.quantity}
        <button data-step="1" aria-label="${html(label)} sayını artır">+</button>
      </div></article>`;
  }).join('') || '<p>Səbətiniz boşdur. <a href="#menu">Menyuya bax →</a></p>';
}
$('#items').onclick = e => {
  if (e.target.matches('a')) $('#basket').close();
  const button = e.target.closest('[data-step]');
  if (!button) return;
  const i = Number(button.closest('.qty').dataset.index);
  const row = cart[i];
  changeQuantity(getProduct(row), button.dataset.step);
  if (e.detail === 0) {
    const index = Math.min(i, cart.length - 1);
    const step = row === cart[i] ? button.dataset.step : '1';
    const next = cart.length ? $(`#items [data-index="${index}"] [data-step="${step}"]`) : $('#items a');
    next.focus({preventScroll:true});
  }
};
const form = $('#checkout');
const deliveryAddress = form.elements.namedItem('address');
const deliveryAddressLabel = $('#delivery-address');
function updateFulfillment() {
  const method = form.querySelector('input[name="fulfillment"]:checked')?.value;
  const isDelivery = method === 'delivery';
  deliveryAddress.required = isDelivery;
  deliveryAddressLabel.hidden = !isDelivery;
  if (!isDelivery) deliveryAddress.setCustomValidity('');
}
// Clear any fields the browser restored on reload, but keep edits on reopening.
$('.floating').addEventListener('click', () => {
  form.reset();
  updateFulfillment();
}, {once:true});
$('.floating').onclick = () => { $('#basket').showModal(); $('#basket').scrollTop = 0; };
form.addEventListener('change', event => {
  if (event.target.name === 'fulfillment') updateFulfillment();
});
form.oninput = e => e.target.setCustomValidity('');
form.onsubmit = async event => {
  event.preventDefault();
  if (!cart.length) return;
  const data = Object.fromEntries(new FormData(form));
  for (const key of ['name','phone',...(data.fulfillment === 'delivery' ? ['address'] : [])]) {
    const field = form.elements.namedItem(key);
    if (!data[key].trim()) field.setCustomValidity('Bu sahəni doldurun.');
    if (key === 'phone' && !/^\+?[\d ()-]+$/.test(data.phone.trim())) field.setCustomValidity('Telefon nömrənizi yoxlayın.');
    if (key === 'phone' && !/^\d{7,15}$/.test(data.phone.replace(/\D/g,''))) field.setCustomValidity('Telefon nömrənizi yoxlayın.');
    if (!field.reportValidity()) return;
  }
  const submit = form.querySelector('[type=submit]');
  submit.disabled=true;
  const ready=await refresh();
  submit.disabled=false;
  if(!ready || !cart.length || !$('#basket').open) return;
  const lines = cart.map(row => {
    const {name,cents,contents,deal} = getProduct(row);
    const promo=deal?" ("+deal.title+", −"+deal.percent+"%)":"";
    const items = contents ? ' — ' + contents.map(([count, food]) => count + ' × ' + food).join(', ') : '';
    return `• ${name}${items}${promo} — ${row.quantity} × ${priceText(cents)} = ${priceText(cents*row.quantity)}`;
  });
  const message = [
    `Salam! ${branch.name} filialından sifariş vermək istəyirəm.`, '', ...lines, '',
    ...(savings()?['Qənaət: '+priceText(savings())]:[]),
    'Yekun: ' + priceText(total()),
    'Sifariş üsulu: ' + (data.fulfillment === 'delivery' ? 'Çatdırılma' : 'Filialdan özüm götürəcəyəm'),
    '',
    'Ad: ' + data.name.trim(), 'Telefon: ' + data.phone.trim(),
    ...(data.fulfillment === 'delivery' ? ['Ünvan: ' + data.address.trim()] : [])
  ];
  if (data.note.trim()) message.push('Qeyd: ' + data.note.trim());
  location.assign(whatsapp(message.join('\n')));
};

let redraw, version, loading, lastMenu;
function refresh(){
  if(loading) return loading;
  loading=(async()=>{
    try {
      const response=await fetch('/api/menu',{cache:'no-store',signal:AbortSignal.timeout?.(12000)});
      if(!response.ok) throw Error();
      const data=await response.json();
      $('#load-error').hidden=$('#order-error').hidden=true;
      window.applyHolidayTheme(data.theme||defaultTheme);
      if(version===data.version) return true;
      // A theme-only update should leave open product dialogs and selections intact.
      const menu=JSON.stringify([data.items,data.offers]);
      if(menu===lastMenu){
        version=data.version;
        return true;
      }
      const firstLoad=!version;
      const selected=new Set(Array.from($$('#grid .product .variant'),picker=>
        getProduct(picker.closest('.product').dataset).uid));
      const prior=cart.map(row=>({...getProduct(row),quantity:row.quantity}));
      $('#product').close();
      buildProducts(data.items,data.offers);
      const current=groups.flatMap(g=>g.products);
      cart.length=0;
      for(const previous of prior){
        const p=current.find(p=>p.uid===previous.uid);
        if(p&&!p.unavailable) cart.push({category:p.category,item:p.item,quantity:previous.quantity});
      }
      redraw();
      for(const picker of $$('#grid .product .variant')){
        const card=picker.closest('.product');
        const p=getProduct(card.dataset);
        const chosen=p.variants.find(([,i])=>{
          const option=groups[p.category].products[i];
          return !option.unavailable && selected.has(option.uid);
        });
        if(chosen && chosen[1]!==p.item){
          setPicker(picker,chosen[1]);
          chooseVariant(card,chosen[1]);
        }
      }
      updateCart();
      lastMenu=menu;
      version=data.version;
      if(prior.some(old=>{
        const p=current.find(item=>item.uid===old.uid);
        return !p||p.unavailable||p.cents!==old.cents||p.regular!==old.regular||p.label!==old.label||p.ingredients!==old.ingredients||
          JSON.stringify(p.contents)!==JSON.stringify(old.contents);
      })){
        $('#order-error').textContent='Menyu yeniləndi. Səbəti və qiymətləri yenidən yoxlayın. Mövcud olmayan məhsullar çıxarıldı.';
        $('#order-error').hidden=false;
        if(!$('#basket').open) $('#basket').showModal();
        return false;
      }
      if(firstLoad&&location.hash.startsWith('#menu/')) document.getElementById(location.hash.slice(1))?.scrollIntoView();
      return true;
    } catch {
      $('#load-error').hidden=false;
      $('#order-error').textContent='Menyunu yoxlamaq mümkün olmadı. Yenidən cəhd edin.';
      $('#order-error').hidden=false;
      return false;
    } finally {
      $('#loading').hidden=true;
      loading=null;
    }
  })();
  return loading;
}
renderMenu();
updateCart();
$('#retry').onclick=refresh;
refresh();
function refreshVisibleMenu(){
  if(!document.hidden) refresh();
}
window.addEventListener('storage',async event=>{
  if(event.key!=='pasam-menu-version'||!event.newValue) return;
  // A read started before the save can still contain the previous catalog.
  if(loading) await loading;
  if(version!==event.newValue) refresh();
});
window.addEventListener('hashchange',refreshVisibleMenu);
window.addEventListener('focus',refreshVisibleMenu);
window.addEventListener('pageshow',event=>{if(event.persisted) refreshVisibleMenu()});
document.addEventListener('visibilitychange',refreshVisibleMenu);
setInterval(refreshVisibleMenu,10000);

const feedback=$('#feedback');
const note=$('#note');
$$('[data-feedback]').forEach(b=>b.onclick=()=>{
  $('#response').textContent='';
  note.hidden=false;
  feedback.showModal();
});
note.onsubmit=async e=>{
  e.preventDefault();
  const send=$('#send-note');
  send.disabled=true;
  const status=$('#response');
  status.textContent='Göndərilir…';
  try{
    const body=Object.fromEntries(new FormData(note));
    const r=await fetch('/api/menu',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({...body,stars:Number(body.stars),action:'feedback'})});
    const data=await r.json();
    if(!r.ok){status.textContent=data.error;return}
    note.reset();
    note.hidden=true;
    status.textContent='Təşəkkür edirik! Rəyiniz rəhbərliyə göndərildi.';
  }catch{status.textContent='Rəy göndərilmədi. Yenidən cəhd edin.'}
  finally{send.disabled=false}
};


