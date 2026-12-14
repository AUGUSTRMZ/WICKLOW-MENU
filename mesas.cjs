'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {randomBytes, createHmac, timingSafeEqual} = require('node:crypto');

class InvalidRequest extends Error {}

module.exports = function mesas(catalog, json) {
  const folder = path.resolve(process.env.WICKLOW_DATA || path.join(__dirname,'.wicklow-mesas'));
  fs.mkdirSync(folder,{recursive:true});
  function savedSecret(name) {
    const file = path.join(folder,name);
    if (!fs.existsSync(file)) fs.writeFileSync(file,randomBytes(24).toString('base64url'),{flag:'wx',mode:0o600});
    return fs.readFileSync(file,'utf8').trim();
  }
  const staff = process.env.WICKLOW_STAFF_KEY || savedSecret('personal.key');
  const secret = savedSecret('mesas.key');
  const tables = (process.env.WICKLOW_TABLES || '12,13,14,15,16,17').split(',').map(s=>s.trim()).filter(s=>/^\d{1,3}$/.test(s));
  const validTables = new Set(tables);
  const file = path.join(folder,'comandas.json');
  let orders = fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):[];
  const visitsFile=path.join(folder,'visitas.json');
  let visits=fs.existsSync(visitsFile)?JSON.parse(fs.readFileSync(visitsFile,'utf8')):{};
  const visit = table => visits[table]||{id:null,open:false};
  const statuses = ['Recibida','En preparación','Lista para runner','En entrega','Entregada'];
  const sign = table => createHmac('sha256',secret).update(table).digest('base64url').slice(0,24);
  function equal(actual, expected) {
    const a=Buffer.from(actual||''), b=Buffer.from(expected);
    return a.length===b.length && timingSafeEqual(a,b);
  }
  function write(target,value) {
    fs.writeFileSync(target+'.tmp',JSON.stringify(value),{mode:0o600});
    fs.renameSync(target+'.tmp',target);
  }
  function commit(next) {
    write(file,next);
    orders=next;
  }
  async function body(req) {
    if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||'')) {
      throw new InvalidRequest('Formato de solicitud inválido.');
    }
    const chunks=[];
    let length=0;
    for await(const chunk of req){
      length+=chunk.length;
      if(length>12000) throw new InvalidRequest('Solicitud demasiado larga.');
      chunks.push(chunk);
    }
    let value;
    try {value=JSON.parse(Buffer.concat(chunks).toString('utf8'))}
    catch {throw new InvalidRequest('La solicitud no contiene JSON válido.')}
    if(!value||typeof value!=='object'||Array.isArray(value)) throw new InvalidRequest('Revisa los datos del pedido.');
    return value;
  }
  function orderLines(lines) {
    if(!Array.isArray(lines)||!lines.length||lines.length>30) throw new InvalidRequest('Elige entre 1 y 30 presentaciones.');
    const seen=new Set();
    return lines.map(line=>{
      if(typeof line?.id!=='string'||seen.has(line.id)||!Number.isInteger(line.qty)||line.qty<1||line.qty>20) {
        throw new InvalidRequest('Revisa los productos y sus cantidades.');
      }
      seen.add(line.id);
      return {id:line.id,qty:line.qty};
    }).sort((a,b)=>a.id.localeCompare(b.id));
  }
  const handle=async(req,res,url)=>{
    const route=url.pathname;
    if(!route.startsWith('/api/mesas/')) return false;
    try{
      if(['/api/mesas/personal','/api/mesas/qr','/api/mesas/turnos'].includes(route)){
        if(!equal(req.headers.authorization,'Bearer '+staff)) {json(res,401,{error:'Clave de personal incorrecta'});return true}
        if(req.method==='GET' && route.endsWith('/turnos')){
          json(res,200,{tables:[...validTables].map(table=>({table,...visit(table)}))});
        }else if(req.method==='POST' && route.endsWith('/turnos')){
          const {table,open,expected}=await body(req);
          if(!validTables.has(table)||typeof open!=='boolean'){json(res,400,{error:'Mesa inválida'});return true}
          const current=visit(table);
          if(current.id!==expected||current.open===open){json(res,409,{error:'La mesa ya cambió de estado. Revisa el panel.'});return true}
          const next=open?{id:randomBytes(16).toString('hex'),open:true}:{...current,open:false};
          const updated={...visits,[table]:next};
          write(visitsFile,updated);
          visits=updated;
          json(res,200,{table,...next});
        }else if(req.method==='GET' && route.endsWith('/qr')){
          const QRCode = require('qrcode');
          const base=process.env.WICKLOW_PUBLIC_URL || url.origin;
          const links=await Promise.all([...validTables].map(async mesa=>{
            const link=new URL(base);
            link.searchParams.set('mesa',mesa);
            link.searchParams.set('qr',sign(mesa));
            return {mesa,url:link.href,qr:await QRCode.toDataURL(link.href,{width:260,margin:4,errorCorrectionLevel:'M'})};
          }));
          json(res,200,{links});
        }else if(req.method==='GET'){
          json(res,200,{orders:orders.filter(order=>order.status!=='Entregada')});
        }else if(req.method==='POST' && route.endsWith('/personal')){
          const {id,from,role}=await body(req);
          const order=orders.find(o=>o.id===id);
          const stage=statuses.indexOf(from);
          if(!order||order.status!==from||!((role==='cocina'&&[0,1].includes(stage))||(role==='runner'&&[2,3].includes(stage)))){
            json(res,409,{error:'Actualiza la lista para ver el estado actual'});return true;
          }
          const updated={...order,status:statuses[stage+1],updated:Date.now()};
          commit(orders.map(o=>o.id===id?updated:o));
          json(res,200,updated);
        }else json(res,405,{});
        return true;
      }
      const table=url.searchParams.get('mesa');
      if (!validTables.has(table) || !equal(url.searchParams.get('qr'),sign(table))) {
        json(res,403,{error:'Escanea el código QR que está en tu mesa'});return true;
      }
      if(route==='/api/mesas/sesion' && req.method==='GET'){json(res,200,{table,...visit(table)});return true}
      if(route!=='/api/mesas/comanda'){json(res,404,{});return true}
      if(req.method==='GET'){
        const order=orders.find(o=>o.id===url.searchParams.get('id')&&o.table===table);
        json(res,order?200:404,order||{error:'Comanda no encontrada'});
        return true;
      }
      if(req.method!=='POST'){json(res,405,{});return true}
      const {id,lines,visitId}=await body(req);
      if(typeof id!=='string'||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id)) {
        throw new InvalidRequest('Identificador de comanda inválido.');
      }
      const requested=orderLines(lines);
      const prior=orders.find(o=>o.id===id);
      if(prior){
        const previous=orderLines(prior.items);
        const same=prior.table===table&&prior.visitId===visitId
          &&JSON.stringify(previous)===JSON.stringify(requested);
        json(res,same?200:409,same?prior:{error:'Esta solicitud ya se utilizó'});return true;
      }
      const current=visit(table);
      if(!current.open||current.id!==visitId){
        json(res,409,{code:'MESA_NO_DISPONIBLE',error:current.open?'La mesa inició una nueva visita. Revisa tu libreta.':'La mesa está cerrada. Pide al personal que la abra.'});return true;
      }
      const items=requested.map(({id,qty})=>{
        const item=catalog.get(id);
        if(!item) throw new InvalidRequest('Un producto ya no está en la carta.');
        return {id,name:item.name,size:item.size,price:item.price,qty};
      });
      const order={id,visitId,number:(orders.at(-1)?.number||0)+1,table,items,total:items.reduce((n,p)=>n+p.price*p.qty,0),status:statuses[0],created:Date.now()};
      commit([...orders,order]);
      json(res,201,order);
    }catch(error){
      if(error instanceof InvalidRequest) json(res,400,{error:error.message});
      else {
        console.error('Error de mesas:',error.code||error.name);
        json(res,500,{error:'No pudimos confirmar la operación. Intenta de nuevo.'});
      }
    }
    return true;
  };
  return {handle,staff};
};
