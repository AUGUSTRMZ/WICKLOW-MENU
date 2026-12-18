'use strict';
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const {Readable} = require('node:stream');
// Lee .env (claves y ajustes) antes de cargar el modelo. Vercel usa sus propias variables de entorno.
try { process.loadEnvFile(path.join(__dirname, '.env')); } catch (error) { if (error.code !== 'ENOENT') throw error; }
const {byId} = require('./carta-servidor.cjs');
const boni = require('./boni-api.cjs');

const root = __dirname;
const port = Number(process.env.PORT || 8093);
const mime = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.webm':'video/webm','.mp4':'video/mp4'};
const allowed = ['http://127.0.0.1:'+port,'http://localhost:'+port,process.env.WICKLOW_PUBLIC_URL,process.env.WICKLOW_BACKEND_URL]
  .filter(Boolean).map(value=>new URL(value));

function json(res, code, body) {
  res.writeHead(code, {'Content-Type':'application/json','Cache-Control':'no-store'});
  res.end(JSON.stringify(body));
}
const {handle:handleTables}=require('./mesas.cjs')(byId,json);
async function rank(req, res, url) {
  const data = req.method === 'POST' ? {body:Readable.toWeb(req),duplex:'half'} : {};
  const result = await boni(new Request(url,{method:req.method,headers:req.headers,...data}));
  res.writeHead(result.status,Object.fromEntries(result.headers));
  res.end(await result.text());
}
const server=http.createServer(async (req,res)=>{
  const origin='http://'+req.headers.host;
  if (!allowed.some(url=>url.host===req.headers.host) ||
      (req.headers.origin && !allowed.some(url=>url.origin===req.headers.origin))) return json(res,403,{});
  try {
    const url = new URL(req.url,origin);
    if (await handleTables(req,res,url)) return;
    if (url.pathname==='/api/boni') return await rank(req,res,url);
    const file = url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname);
    if (!/^\/(?:(?:index|personal)\.html|(?:js|css|assets)\/[a-zA-Z0-9_./ -]+)$/.test(file) || file.includes('..') || !['HEAD','GET'].includes(req.method)) return json(res,404,{});
    const resource=path.join(root,file.slice(1));
    const stat=await fs.promises.stat(resource);
    const type=mime[path.extname(resource)];
    if (!stat.isFile()||!type) return json(res,404,{});
    res.writeHead(200,{'Content-Type':type,'Content-Length':stat.size,'Cache-Control':'no-cache'});
    if(req.method==='HEAD') res.end();
    else fs.createReadStream(resource).on('error',()=>res.destroy()).pipe(res);
  } catch {
    if (res.headersSent) res.destroy();
    else json(res,404,{});
  }
});
server.listen(port,process.env.WICKLOW_BIND||'127.0.0.1',()=>console.log('Wicklow · http://127.0.0.1:'+port+'/'));
