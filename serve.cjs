const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const types = {
  '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8',
  '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg', '.ttf':'font/ttf', '.webp':'image/webp', '.mp3':'audio/mpeg'
};
http.createServer((req,res) => {
  const route = req.url.split('?')[0];
  if (route === '/api/menu') {
    const preview = req.method==='GET';
    res.writeHead(preview ? 200 : 503,{'Content-Type':'application/json; charset=utf-8'});
    return res.end(JSON.stringify(preview ? {version:'preview',items:require('./menu').initialItems} : {error:'Yerli baxış rejimi'}));
  }
  const file = route === '/' ? '/index.html' : route;
  const missing = () => res.writeHead(404).end();
  if (!/^\/(index\.html|style\.css|app\.js|winter\.js|themes\.(js|css)|menu\.js|assets\/[a-zA-Z0-9_-]+\.(png|jpg|webp|svg|ttf|mp3))$/.test(file)) return missing();
  fs.readFile(path.join(__dirname,file), (err,data) => {
    if (err) return missing();
    res.writeHead(200, {'Content-Type':types[path.extname(file)], 'Cache-Control':'no-cache'});
    res.end(data);
  });
}).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173'));
