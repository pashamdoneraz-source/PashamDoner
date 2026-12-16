// One list for the appearance picker, the discount calendar and server validation.
// https://president.az/az/pages/view/azerbaijan/holidays
// Novruz dates are suggestions. Religious holidays require the year's official dates.
const holidayThemes = [
  {"id":"winter","title":"Yeni il bayramı","style":"snow","song":"Şən zənglər","file":"bells","from":"01-01","until":"01-02"},
  {"id":"novruz","title":"Novruz bayramı","style":"spring","song":"Bahar yeli","file":"novruz","from":"03-20","until":"03-24"},
  {"id":"ramazan","title":"Ramazan bayramı","style":"night","song":"Hilal işığı","file":"ramazan"},
  {"id":"qurban","title":"Qurban bayramı","style":"dawn","song":"Sübh duası","file":"qurban"},
  {"id":"women","title":"Beynəlxalq Qadınlar Günü","style":"roses","song":"Çiçək valsı","file":"women","from":"03-08"},
  {"id":"may","title":"Faşizm üzərində Qələbə Günü","style":"medal","song":"Sülh səhəri","file":"may","from":"05-09"},
  {"id":"independence","title":"Müstəqillik Günü","style":"flag","song":"Azad səma","file":"independence","from":"05-28"},
  {"id":"rescue","title":"Milli Qurtuluş Günü","style":"flag","song":"İşıqlı yol","file":"rescue","from":"06-15"},
  {"id":"army","title":"Silahlı Qüvvələr Günü","style":"medal","song":"Vətən ruhu","file":"army","from":"06-26"},
  {"id":"sovereignty","title":"Dövlət Suverenliyi Günü","style":"flag","song":"Zirvələr","file":"sovereignty","from":"09-20"},
  {"id":"restoration","title":"Müstəqilliyin Bərpası Günü","style":"flag","song":"Yurdum","file":"restoration","from":"10-18"},
  {"id":"victory","title":"Zəfər Günü","style":"medal","song":"Zəfər sədası","file":"victory","from":"11-08"},
  {"id":"flag","title":"Dövlət Bayrağı Günü","style":"flag","song":"Üç rəng","file":"flag","from":"11-09"},
  {"id":"constitution","title":"Konstitusiya Günü","style":"flag","song":"Birlik yolu","file":"constitution","from":"11-12"},
  {"id":"revival","title":"Milli Dirçəliş Günü","style":"flag","song":"Oyanış","file":"revival","from":"11-17"},
  {"id":"solidarity","title":"Dünya Azərbaycanlılarının Həmrəyliyi Günü","style":"flag","song":"Bir süfrə","file":"solidarity","from":"12-31"}
];
const holidayMusic = [
  ...holidayThemes.map(({file,song})=>({file,song})),
  {file:'snow',song:'Qış nəğməsi (əvvəlki)'}
];
const defaultTheme = {id:'winter', music:true};
if (typeof module !== 'undefined') module.exports={holidayThemes,holidayMusic,defaultTheme};
