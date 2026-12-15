function burgerSet(burger, price) {
  return [burger + ' Set', price, [[1,burger],[1,'İçki 0,3 l'],[1,'Kartof fri']]];
}

const menu = [
 ['Toyuq dönərlər','chicken',[
   ['Toyuq Dönər Çörək',2.80,'Çörək arasında toyuq dönər 80 qr, kahı, xiyar, pomidor, mayonez',{sizes:{Orta:3.80,Böyük:4.80}}],
   ['Toyuq Dönər Lavaş',3.00,'Lavaş arasında toyuq dönər 90 qr, kahı, xiyar, pomidor, mayonez',{sizes:{Orta:4.00,Böyük:5.00}}],
   ['Toyuq Dönər Bastırma 300 qr',3.90,'Çörək içərisində toyuq dönər 100 qr, kahı, xiyar, pomidor, mayonez'],
   ['Toyuq Dönər Şaurma 270 qr',3.80,'Çörək/lavaş arasında toyuq dönər 80 qr, kahı, turşu xiyar, pomidor, mayonez'],
   ['Toyuq Dönər Tombik 320 qr',4.50,'Çörək arasında toyuq dönər 100 qr, kahı, turşu xiyar, pomidor, mayonez, pendir, fri'],
   ['Toyuq Dönər Paşam Lavaş 340 qr',6.00,'Xəmir arasında toyuq dönər 120 qr, kahı, xiyar, pomidor, pendir, fri'],
   ['Toyuq Dönər Ərəb Şaurma 200 qr',5.50,'Xüsusi lavaş arasında toyuq 80 qr, xüsusi sous, fri, göy soğan, pomidor'],
   ['Toyuq Dönər Limuzin 550 qr',5.90,'Çörək arasında toyuq dönər 200 qr, kahı, xiyar, pomidor, mayonez'],
   ['Toyuq Dönər Berlin 220 qr',5.00,'Tombik çörək arasında toyuq 90 qr, xüsusi sous, pomidor, xiyar, qırmızı kələm'],
   ['Toyuq Dönər Lahmacun 210 qr',5.00,'Lahmacun arasında toyuq dönər 60 qr'],
   ['Toyuq Dönər Paşam Şaurma 150 qr',5.50,'Ətli lahmacun arasında toyuq dönər 150 qr'],
   ['Toyuq Dönər Paşam Fırın 280 qr',6.50,'Xəmir ilə toyuq dönər 100 qr, kahı, turşu xiyar, pomidor, yaşıl bibər, pendir'],
   ['Toyuq Dönər Paşam Pide 360 qr',8.50,'Çörək arasında toyuq dönər 150 qr, xiyar, pomidor'],
   ['Toyuq Dönər Porsion 200 qr',8.00,'Tabaqda toyuq dönər 110 qr, fri, xiyar, pomidor, mayonez-ketçup, çörək'],
   ['Toyuq Dönər Plovüstü 240 qr',9.00,'Tabaqda plov üstündə toyuq dönər 110 qr, xiyar, pomidor'],
   ['Toyuq Dönər İsgəndər 220 qr',11.00,'Tabaqda toyuq dönər 120 qr, üzərində qatıq, suxarı, közlənmiş pomidor və bibər']
 ]],
 ['Ət dönərlər','meat',[
   ['Ət Dönər Çörək',3.50,'Çörək arasında ət dönər 80 qr, kahı, xiyar, pomidor, mayonez',{weight:250,sizes:{Orta:5.00,Böyük:6.50}}],
   ['Ət Dönər Lavaş',3.90,'Lavaş arasında ət dönər 90 qr, kahı, xiyar, pomidor, mayonez',{weight:260,sizes:{Orta:5.00,Böyük:7.00}}],
   ['Ət Dönər Bastırma 300 qr',4.50,'Çörək içərisində ət dönər 100 qr, kahı, xiyar, pomidor, mayonez'],
   ['Ət Dönər Şaurma 270 qr',4.30,'Çörək/lavaş arasında ət dönər 80 qr, kahı, turşu xiyar, pomidor, mayonez'],
   ['Ət Dönər Tombik 320 qr',5.50,'Çörək arasında ət dönər 100 qr, kahı, xiyar, pomidor, mayonez'],
   ['Ət Dönər Paşam Lavaş 340 qr',9.00,'Xəmir arasında ət dönər 120 qr, kahı, xiyar, pomidor, pendir, fri'],
   ['Ət Dönər Ərəb Şaurma 260 qr',6.00,'Xüsusi lavaş arasında ət 90 qr, xüsusi sous, fri, göy soğan, pomidor'],
   ['Ət Dönər Limuzin 550 qr',7.30,'Çörək arasında ət dönər 150 qr, kahı, xiyar, pomidor, mayonez'],
   ['Ət Dönər Berlin 270 qr',6.00,'Tombik çörək arasında ət 80 qr, xüsusi sous, pomidor, xiyar, qırmızı kələm'],
   ['Ət Dönər Lahmacun 210 qr',6.00,'Çörək arasında ət dönər 150 qr, kahı, xiyar, pomidor, mayonez'],
   ['Ət Dönər Paşam Fırın 280 qr',7.00,'Xəmir ilə ət dönər 100 qr, kahı, turşu xiyar, pomidor, yaşıl bibər, pendir'],
   ['Ət Dönər Paşam Pide 360 qr',9.00,'Çörək arasında ət dönər 150 qr, xiyar, pomidor'],
   ['Ət Dönər Porsion 200 qr',11.00,'Tabaqda ət dönər 110 qr, fri, xiyar, pomidor, mayonez-ketçup, çörək'],
   ['Ət Dönər Plovüstü 240 qr',11.00,'Tabaqda plov üstündə ət dönər 110 qr, xiyar, pomidor'],
   ['Ət Dönər İsgəndər 220 qr',12.00,'Tabaqda ət dönər 120 qr, üzərində qatıq, suxarı, közlənmiş pomidor və bibər']
 ]],
 ['Pizzalar','pizza',[
   // Prices for 28, 30 and 32 cm respectively. A null price disables that size.
   ['Marqarita',[8.00,11.00,null]],
   ['Sosisli',[8.00,11.00,null]],
   ['Kolbasalı',[8.00,11.00,null]],
   ['Göbələkli',[8.00,11.00,null]],
   ['Peperoni',[8.00,12.00,null]],
   ['Sucuqlu',[9.00,12.00,null]],
   ['Toyuqlu',[9.00,13.00,null]],
   ['Ətli',[10.00,14.00,null]],
   ['Qarışıq',[10.00,14.00,null]],
   ['Paşam',[11.00,15.00,null]]
 ]],
 ['Pidelər','pide',[
   ['Pide Pendirli 260 qr',6.50,'Sadə xəmir üzərində pendir'],
   ['Pide Toyuqlu 290 qr',6.70,'Sadə xəmir üzərində toyuq 90 qr, pendir'],
   ['Pide Qiyməli 230 qr',6.80,'Sadə xəmir üzərində qiymə 100 qr'],
   ['Pide Sucuklu 280 qr',8.00,'Sadə xəmir üzərində sucuk, pendir'],
   ['Pide Paşam 380 qr',8.50,'Sadə xəmir üzərində kolbasa, sosis, bibər, pomidor, göbələk, zeytun, pendir'],
   ['Pide Qapalı 340 qr',9.00,'Sadə xəmir üzərində pomidor, bibər, ət 40 qr, pendir']
 ]],
 ['Burgerlər','burger',[
   ['Burger Toyuq 230 qr',5.00,'Çörək, toyuq əti 90 qr, kahı, sous, turşu xiyar, pomidor'],
   ['Burger Ət 230 qr',5.50,'Çörək, ət 90 qr, kahı, sous, turşu xiyar, pomidor'],
   ['Çizburger Toyuq 230 qr',6.00,'Çörək, toyuq əti 90 qr, pendir, kahı, sous, turşu xiyar, pomidor'],
   ['Çizburger Ət 230 qr',6.50,'Çörək, ət 90 qr, pendir, kahı, sous, turşu xiyar, pomidor'],
   ['Burger Toyuq 2X 320 qr',6.00,'Çörək, toyuq əti 180 qr, kahı, sous, turşu xiyar, pomidor'],
   ['Burger Ət 2X 320 qr',6.50,'Çörək, ət 180 qr, kahı, sous, turşu xiyar, pomidor'],
   ['Kartof Fri 160 qr',3.00],
   ['Naqget (5 ədəd)',6.00],
   burgerSet('Burger Toyuq',7.00),
   burgerSet('Burger Ət',8.00),
   burgerSet('Çizburger Toyuq',7.50),
   burgerSet('Çizburger Ət',8.50),
   burgerSet('Burger Toyuq 2X',8.00),
   burgerSet('Burger Ət 2X',9.00)
 ]],
 ['Lahmacun və tantuni','lahmacun',[
   ['Lahmacun Sadə 150 qr',2.60,'Sadə xəmir üzərində qiymə 80 qr'],
   ['Lahmacun Pendirli 210 qr',3.50,'Sadə xəmir üzərində qiymə 80 qr, pendir'],
   ['Lahmacun Qozlu 170 qr',3.30,'Sadə xəmir üzərində qiymə 80 qr, qoz'],
   ['Lahmacun Qarışıq 230 qr',3.50,'Sadə xəmir üzərində qiymə 80 qr, pendir, qoz'],
   ['Klab Sendviç',8],['Çörək Tantuni',5],['Lavaş Tantuni',5],['Porsiyon Tantuni',9]
 ]],
 ['Setlər','sets',[
   ['Ailəvi set',22.90,[[1,'Qarışıq pizza'],[4,'Sadə lahmacun'],[1,'Coca-Cola (1 l)']]],
   ['Doyumlu set',22,[[4,'Dönər'],[4,'Sadə lahmacun'],[4,'Coca-Cola (0,3 l)']],{choice:true}],
   ['Combo Max set',38,[[3,'Toyuq burger'],[3,'Kartof fri'],[1,'Qarışıq pizza'],[3,'Coca-Cola (0,3 l)']]],
   ['Tantuni kombo set',27,[[4,'Tantuni'],[4,'Kartof fri'],[4,'Paket ayran']]],
   ['Dördlü set',24,[[4,'Mərci şorbası'],[4,'Toyuq dönər'],[4,'Paket ayran']]],
   ['Uşaq menyusu',7,[[1,'Nuggets (porsiya)'],[1,'Kartof fri'],[1,'Meyvə şirəsi (çöplü)']]],
   ['Biznes lunch',5.90,[[1,'Dönər'],[1,'Mərci şorbası'],[1,'Paket ayran']],{choice:true}],
   ['Biznes lunch (lahmacun)',5.80,[[1,'Sadə lahmacun'],[1,'Mərci şorbası'],[1,'Coca-Cola (0,3 l)']]]
 ]],
 ['Şorbalar','soup',[['Mərci yarım',1.50],['Mərci tam',3],['Toyuq şorbası',4.50],['Tomat şorbası',4.50],['Göbələk şorbası',4.50]]],
 ['İçkilər','drinks',[
   ['Paket Ayran',1.50],
   ['Təbii Limonad',2.50,null,{unavailable:true}],
   ['Coca-Cola 0,3 l',1],
   ['Coca-Cola 0,5 l',2],
   ['Coca-Cola 330 ml (banka)',2.50],
   ['Coca-Cola 330 ml (şüşə)',2.50],
   ['Coca-Cola Zero 330 ml (banka)',2.50],
   ['Pepsi 0,3 l',1],
   ['Pepsi 0,5 l',2],
   ['Fanta 0,3 l',1],
   ['Fanta 0,5 l',2],
   ['Fanta 330 ml (banka)',2.50],
   ['Sprite 0,3 l',1],
   ['Sprite 0,5 l',2],
   ['Sprite 330 ml (banka)',2.50],
   ['Ice Tea 330 ml (banka)',2.50]
 ]]
];

// Convert the original price list once, before any manager edits.
const categories = menu.map(([title,key]) => ({title:key === 'sets' ? 'Kombo menyular' : title,key}));
const initialItems = menu.flatMap(([,group,rows]) => rows.map(([title,price,details,meta={}],i) => {
  const weight = Number(title.match(/ (\d+) qr$/)?.[1] || meta.weight || 0);
  const name = title.replace(/ \d+ qr$/, '') + (group === 'pizza' ? ' pizza' : '');
  let options = [['',price]];
  if (meta.sizes) options = [['Standart',price],...Object.entries(meta.sizes)];
  if (meta.choice) options = [['Toyuq dönər',price],['Ət dönər',price]];
  if (group === 'pizza') options = ['Kiçik (28 sm)','Orta (30 sm)','Böyük (32 sm)'].map((label,j)=>[label,price[j]]);
  return {
    id:group+'-'+i, group, name, weight, blocked:!!meta.unavailable,
    details:typeof details === 'string' ? details : '',
    contents:Array.isArray(details) ? details : [],
    options:options.map(([label,value],j)=>({id:'v'+j,label,price:value,blocked:value===null}))
  };
}));
if (typeof module !== 'undefined') module.exports = {categories,initialItems};
