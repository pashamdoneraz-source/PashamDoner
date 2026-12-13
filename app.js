const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);
const priceText = cents => '₼' + (cents / 100).toFixed(2);
const branch = {name:'Masazır', address:'Masazır qəsəbəsi, Qurtuluş 93 yaşayış kompleksi', phone:'+994 51 515 52 75'};
const whatsapp = message => 'https://wa.me/994773413525?text=' + encodeURIComponent(message);
function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}
function showLocation({name, phone, address}) {
  $$('[data-city]').forEach(node => node.textContent = name);
  $$('[data-address]').forEach(node => node.textContent = address);
  $$('[data-phone]').forEach(node => node.textContent = phone);
  $('#number').textContent = phone;
  $$('[data-phone], #contact-phone').forEach(node => node.href = 'tel:' + phone.replaceAll(' ', ''));
  $$('[data-chat]').forEach(node => node.href = whatsapp(`Salam! ${name} filialından sifariş vermək istəyirəm.`));
  const search = encodeURIComponent('Paşam Dönər, ' + address);
  $$('[data-map]').forEach(node => node.href = 'https://www.google.com/maps/search/?api=1&query=' + search);
  $('.map iframe').title = name + ' filialı — Google Maps';
  $('.map iframe').src = 'https://maps.google.com/maps?q=' + search + '&z=15&output=embed';
}
showLocation(branch);
function toggleNav(open) {
  $('#mobile').hidden = !open;
  $('.toggle').setAttribute('aria-expanded', open);
  $('.toggle').setAttribute('aria-label', open ? 'Menyunu bağla' : 'Menyunu aç');
}
$('.toggle').onclick = () => toggleNav($('#mobile').hidden);
$('#mobile').onclick = () => toggleNav(false);
$$('dialog').forEach(dialog => {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.onclick = event => {
    const r = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom)) dialog.close();
  };
});

// Keep the original category and item indices for saved baskets.
const pizzaSizes = ['Kiçik (28 sm)','Böyük (32 sm)'];
const groups = menu.map(([title, key, rows], category) => {
  const options = rows.flatMap(([name, price]) => {
    if (key === 'pizza') {
      return price.split(' / ').map((value, i) => [name.split(' · ')[0] + ' pizza — ' + pizzaSizes[i].toLocaleLowerCase('az'), Number(value)]);
    }
    return [[name, price]];
  });
  const products = options.map(([name, price], item) => {
    let label = name, description = '';
    if (key === 'sets') {
      [label, description] = name.split(' — ');
      if (item >= 6) label += item === 6 ? ' (dönər)' : ' (lahmacun)';
    }
    return {category, item, label, name, description, cents: Math.round(price * 100)};
  });
  // Variants share a card but retain distinct basket identifiers.
  if (key === 'pizza') {
    products.forEach((p, i) => {
      if (i % 2) p.variantOnly = true;
      else p.variants = [[pizzaSizes[0],i],[pizzaSizes[1],i+1]];
    });
  }
  if (key === 'sets') {
    for (const item of [1,6]) {
      const p = products[item];
      p.variants = [['Toyuq dönər',item],['Ət dönər',products.length]];
      p.photoId = item;
      const beef = {...p, item:products.length, photoId:item === 1 ? 8 : item, variantOnly:true};
      products.push(beef);
      for (const [choice, food] of [[p,'toyuq'],[beef,'ət']]) {
        choice.description = choice.description.replace('dönər', food + ' dönər');
        choice.name = choice.name.replace('dönər', food + ' dönər');
        choice.label = choice.label.split(' (')[0] + ' (' + food + ' dönər)';
      }
    }
  }
  return {title:key === 'sets' ? 'Kombo menyular' : title, key, products};
});
const ordered = [6,0,1,4,2,3,5,7,8].map(i => groups[i]);
const getProduct = row => groups[row.category]?.products[row.item];
function photo(product) {
  let sheet = groups[product.category].key;
  let cell = product.category === 6 ? (product.photoId ?? product.item) : product.item;
  if (product.category === 0 && [2,7].includes(product.item)) cell = product.item === 2 ? 0 : 7;
  if (product.category === 1 && product.item === 2) cell = 0;
  if (product.category === 6) sheet = 'sets';
  if (sheet === 'pizza') cell = Math.floor(cell / 2);
  if (['chicken','meat'].includes(sheet) && cell >= 9) {
    cell = cell - 9 + product.category * 3;
    sheet = 'extra';
  } else if (sheet === 'pizza' && cell === 9) {
    sheet = 'extra'; cell = 6;
  } else if (sheet === 'burger' && cell >= 8) {
    sheet = 'extra'; cell -= 1;
  } else if (sheet === 'drinks' && cell >= 2) {
  sheet = 'branded';
    cell -= 2;
  }
  const size = 3;
  if (product.category === 8 && product.item === 10) {
    return '<span class="art"><img class="single-product" src="assets/menu-branded-v3-cell8.jpg" alt="Fuse Tea şaftalı, 500 ml" loading="eager"></span>';
  }
  if (product.category === 6 && product.item === 8) {
    return '<span class="art"><img class="single-product" src="assets/menu-sets-doyumlu-beef.jpg" alt="Ət dönərli doyumlu set" loading="eager"></span>';
  }
  if (product.category === 6 && cell === 6) {
    const meat = product.item === 9;
    const image = meat ? 'menu-business-lunch-meat.jpg' : 'menu-business-lunch.jpg';
    const label = meat ? 'Ət dönəri, mərci və ayran' : 'Toyuq dönəri, mərci və ayran';
    return `<span class="art"><img class="single-product" src="assets/${image}" alt="${label}" loading="eager"></span>`;
  }
  const version = sheet === 'sets' && [1,6].includes(cell) ? 'v3' :
    ['pizza','soup','pide','drinks','sets'].includes(sheet) ? 'grid' : 'v3';
  const standaloneCells = {chicken:[4,5,6,7],meat:[6,7],burger:[6,7],extra:[7,8],pizza:[6,7],branded:[6],lahmacun:[6]};
  if (standaloneCells[sheet]?.includes(cell)) {
    return `<span class="art"><img class="single-product" src="assets/menu-${sheet}-${version}-cell${cell}.jpg" alt="" loading="eager"></span>`;
  }
  return `<span class="art" style="--scale:${size * 100}%;--x:${-(cell % size) * 100}%;--y:${-Math.floor(cell / size) * 100}%"><img src="assets/menu-${sheet}-${version}.jpg" alt="" loading="lazy"></span>`;
}
$('#gallery').innerHTML = [0,2,5,6].map(id => `<a href="#menu/sets" aria-label="${groups[6].products[id].label}">${photo(groups[6].products[id])}</a>`).join('');

const icons = {
  all:'M4 43h56M8 39h47M9 34a23 23 0 0 1 46 0ZM32 11V6m-4 0h8M7 49h25l6 5h15l5-5M16 26q3-6 9-8',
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
const allGroup = {title:'Bütün məhsullar', key:'all', products:ordered.flatMap(g => g.products)};
function switcher(group) {
  const nav = $('#categories');
  nav.innerHTML = [allGroup,...ordered].map(g =>
    `<a href="#menu/${g.key}" ${g===group?'aria-current="page"':''}><i><svg viewBox="0 0 64 64"><path d="${icons[g.key]}"/></svg></i>${g.title}</a>`).join('');
  const current = nav.querySelector('[aria-current]');
  nav.scrollLeft = current.offsetLeft - nav.offsetLeft - (nav.clientWidth - current.offsetWidth)/2;
}

function categoryCards() {
  return ordered.map(({key,title}) => {
    const file = ({meat:'beef',sets:'set'})[key] || key;
    return `<a class="category" href="#menu/${key}" aria-label="${title} menyusuna bax"><img src="assets/food-${file}-v2.jpg" alt="" loading="lazy"><h3>${title}</h3></a>`;
  }).join('');
}

function variantPicker(p, title, selected = p.item, scope = 'card') {
  if (!p.variants) return '';
  const name = `${scope}-${p.category}-${p.item}`;
  const selectedLabel = p.variants.find(([,id]) => id === selected)[0];
  return `<div class="variant">
    <button type="button" class="choice" aria-haspopup="listbox" aria-controls="${name}" aria-expanded="false">
      <span>${selectedLabel}</span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 8 5 5 5-5"/></svg>
    </button>
    <div class="options" role="listbox" id="${name}" aria-label="${title} — seçim" hidden>
      ${p.variants.map(([label,id]) => `<button type="button" role="option" tabindex="-1" data-value="${id}" aria-selected="${id===selected}">
        <span>${label}</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8 3.4 3.4L13 5"/></svg>
      </button>`).join('')}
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
  const below = (dialog?.bottom ?? innerHeight) - bounds.bottom;
  picker.classList.toggle('above', below < list.offsetHeight + 10 && bounds.top - (dialog?.top ?? 0) > below);
  trigger.setAttribute('aria-expanded', 'true');
  list.querySelector('[aria-selected=true]').focus({preventScroll:true});
}
function setPicker(picker, value) {
  const selected = picker.querySelector(`[data-value="${value}"]`);
  picker.querySelector('[aria-selected=true]').setAttribute('aria-selected','false');
  selected.setAttribute('aria-selected','true');
  picker.querySelector('.choice span').textContent = selected.textContent.trim();
}
document.addEventListener('variantchange',event=>{
  const card=event.target.closest('.product');
  if(card) chooseVariant(card,event.detail);
});
document.addEventListener('click', e => {
  const picker = e.target.closest('.variant');
  if (!picker) return;
  if (e.target.closest('.choice')) {
    if (picker.querySelector('.options').hidden) openPicker(picker);
    else closePicker(picker);
    return;
  }
  const option = e.target.closest('[role=option]');
  if (!option) return;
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
  const options = [...list.children];
  const index = options.indexOf(e.target);
  const next = e.key === 'Home' ? 0 : e.key === 'End' ? options.length-1 : index + (e.key === 'ArrowUp' ? -1 : 1);
  options[(next+options.length)%options.length].focus({preventScroll:true});
});

function productCards(group) {
  return group.products.filter(p => !p.variantOnly).map(p => {
    const title = !p.variants ? p.label : p.label.split(' — ')[0].split(' (')[0];
    return `
    <article class="product" data-category="${p.category}" data-item="${p.item}">
      <button class="open" aria-haspopup="dialog">${photo(p)}<h3>${title}</h3><strong>${priceText(p.cents)}</strong></button>
      ${variantPicker(p,title)}
      <button class="pill add">Səbətə əlavə et</button>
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
  const image = card.querySelector('.art');
  if (image && [0,1].includes(product.category) && (product.category === 1 ? product.item === 2 : [2,7].includes(product.item))) {
    const visual = photo(product);
    image.outerHTML = visual;
  }
  if (product.category === 6 && image) image.outerHTML = photo(product);
  if (price.textContent !== priceText(product.cents)) {
    price.textContent = priceText(product.cents);
    highlightChange(price);
  }
  card.querySelector('.add').textContent = 'Səbətə əlavə et';
  return product;
}
$('#grid').addEventListener('variantchange', event => {
  chooseVariant(event.target.closest('.product'),event.detail);
});

function route() {
  const [page,key] = location.hash.slice(1).split('/');
  const isMenu = page === 'menu';
  const group = isMenu && [allGroup,...groups].find(g => g.key === key);
  const title = group ? group.title : 'Menyu';
  $$('dialog[open]').forEach(dialog => dialog.close());
  toggleNav(false);
  document.body.classList.toggle('menu-page', isMenu);
  $$('.home').forEach(element => element.hidden = isMenu);
  $('#page-heading').hidden = !isMenu;
  $('#page-heading h1').textContent = title;
  $('#crumbs').innerHTML = '<a href="#top">Ana səhifə</a><b>/</b>' +
    (group ? `<a href="#menu">Menyu</a><b>/</b><span>${title}</span>` : 'Menyu');
  document.title = isMenu ? title + ' | Paşam Dönər' : 'Paşam Dönər | Dönərin əsl ləzzəti';
  $('#categories').hidden = !group;
  $('#all').hidden = Boolean(group);
  if (group) switcher(group);
  $('#grid').innerHTML = group ? productCards(group) : categoryCards();
  if (['haqqimizda','filiallar','elaqe'].includes(page)) {
    document.getElementById(page).scrollIntoView();
  } else window.scrollTo(0,0);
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
  $('#buy').onclick = () => { add(getProduct(card.dataset)); dialog.close(); };
  dialog.showModal();
  dialog.scrollTop = 0;
}
function showProduct(p) {
  $('.detail-art').innerHTML = photo(p);
  const pizza = p.category === 2;
  $('#description-title').textContent = pizza ? 'Ölçü' : 'Təsvir';
  $('#product-name').textContent = p.label;
  $('#product-price').textContent = $('#unit-price').textContent = priceText(p.cents);
  $('#product-group').textContent = groups[p.category].title;
  const food = ['toyuq','ət'][p.category];
  const descriptions = [
    'Dönər çörəyində ' + food + ' dönəri.', 'Nazik lavaşa bükülmüş ' + food + ' dönəri.',
    'Yanları bağlı dairəvi çörəyin ucunda ' + food + ' əti, kahı, pomidor və xiyar salatı.', 'Şaurma üsulu ilə hazırlanmış ' + food + ' dönəri.',
    'Paşam üsulu ilə lavaşda ' + food + ' dönəri.', 'Yumru tombik çörəyində ' + food + ' dönəri.',
    'Lahmacun içində ' + food + ' dönəri.', 'Tam qapalı çörəkdə sobada bişirilmiş ' + food + ' dönəri.',
    'Pide üzərində ' + food + ' dönəri.', 'Boşqabda təqdim olunan ' + food + ' dönəri.',
    'Plov üzərində ' + food + ' dönəri' + (p.category === 0 ? ', yanında pomidor, xiyar və kahı salatı.' : '.'), 'İsgəndər üsulu ilə hazırlanmış ' + food + ' dönəri.'
  ];
  $('#description').textContent = pizza ? pizzaSizes[p.item % 2] : p.description || (food ? descriptions[p.item] : p.name + ' — 1 ' + (p.category === 8 ? 'ədəd' : 'porsiya') + '.');
}
$('#grid').onclick = e => {
  const card = e.target.closest('.product');
  if (!card) return;
  const p = getProduct(card.dataset);
  if (e.target.closest('.open')) detail(card);
  const button = e.target.closest('.add');
  if (button) {
    add(p);
    button.textContent = 'Əlavə edildi ✓';
    clearTimeout(button.timer);
    button.timer = setTimeout(() => button.textContent = 'Səbətə əlavə et', 1200);
  }
};
// Keep old drink IDs from being mistaken for different products after removals.
function loadBasket() {
  const current = read('pasham-cart-v2', null);
  if (current !== null) return current;
  const old = read('pasham-cart', []);
  if (!Array.isArray(old)) return [];
  return old.filter(r => r && (r.category !== 8 || ![9,12].includes(r.item)))
    .map(r => r.category === 8 && [10,11].includes(r.item) ? {...r,item:r.item-1} : r);
}
const saved = loadBasket();
let cart = Array.isArray(saved) ? saved.filter(row => row && Number.isInteger(row.category) &&
  Number.isInteger(row.item) && getProduct(row) && Number.isSafeInteger(row.quantity) && row.quantity>0) : [];
const total = () => cart.reduce((sum,row) => sum + getProduct(row).cents * row.quantity, 0);
function add({category,item}) {
  const row = cart.find(r => r.category === category && r.item === item);
  if (row) row.quantity++;
  else cart.push({category,item,quantity:1});
  updateCart();
  highlightChange($('#count'));
}
function updateCart() {
  save('pasham-cart-v2', cart);
  $('.floating').hidden = !cart.length;
  $('#count').textContent = cart.reduce((sum,r) => sum+r.quantity,0);
  $('#total strong').textContent = priceText(total());
  $('#checkout').hidden = !cart.length;
  $('#items').innerHTML = cart.map((row, index) => {
    const product = getProduct(row);
    const {label,cents} = product;
    return `<article>${photo(product)}<div class="item-copy"><b>${label}</b><small>${priceText(cents)} × ${row.quantity}</small></div>
      <strong>${priceText(cents*row.quantity)}</strong>
      <div class="qty" data-index="${index}"><button data-change="-1" aria-label="${label} sayını azalt">−</button>${row.quantity}<button data-change="1" aria-label="${label} sayını artır">+</button></div></article>`;
  }).join('') || '<p>Səbətiniz boşdur. <a href="#menu">Menyuya bax →</a></p>';
}
$('#items').onclick = e => {
  if (e.target.matches('a')) $('#basket').close();
  if (!e.target.dataset.change) return;
  const i = Number(e.target.parentElement.dataset.index);
  cart[i].quantity += Number(e.target.dataset.change);
  if (cart[i].quantity === 0) cart.splice(i,1);
  updateCart();
};
$('.floating').onclick = () => { $('#basket').showModal(); $('#basket').scrollTop = 0; };
const form = $('#checkout');
const deliveryAddress = form.elements.namedItem('address');
const deliveryAddressLabel = $('#delivery-address');
function updateFulfillment() {
  const method = form.querySelector('input[name="fulfillment"]:checked')?.value;
  const isDelivery = method === 'delivery';
  deliveryAddress.required = isDelivery;
  deliveryAddressLabel.hidden = !isDelivery;
  $('#fulfillment-note').textContent = isDelivery
    ? 'Çatdırılma haqqı WhatsApp-da dəqiqləşdiriləcək.'
    : method === 'pickup' ? 'Sifarişi filialdan özünüz götürəcəksiniz.' : 'Sifariş üçün götürmə üsulunu seçin.';
}
form.addEventListener('change', event => {
  if (event.target.name === 'fulfillment') updateFulfillment();
});
form.oninput = e => e.target.setCustomValidity('');
form.onsubmit = event => {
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
  const lines = cart.map(row => {
    const {name,cents} = getProduct(row);
    return `• ${name} — ${row.quantity} × ${priceText(cents)} = ${priceText(cents*row.quantity)}`;
  });
  const message = [
    `Salam! ${branch.name} filialından sifariş vermək istəyirəm.`, '', ...lines, '',
    'Yekun: ' + priceText(total()),
    'Sifariş üsulu: ' + (data.fulfillment === 'delivery' ? 'Çatdırılma' : 'Filialdan özüm götürəcəyəm'),
    ...(data.fulfillment === 'delivery' ? ['Çatdırılma haqqı: dəqiqləşdiriləcək'] : []), '',
    'Ad: ' + data.name.trim(), 'Telefon: ' + data.phone.trim(),
    ...(data.fulfillment === 'delivery' ? ['Ünvan: ' + data.address.trim()] : [])
  ];
  if (data.note.trim()) message.push('Qeyd: ' + data.note.trim());
  window.open(whatsapp(message.join('\n')), '_blank', 'noopener,noreferrer');
};
window.addEventListener('hashchange', route);
route();
updateCart();


