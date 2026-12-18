'use strict';
const {byId,canInterpretOrder,mentionedOrderNames,presentationKey,statedOrderQuantities,BoniPrompt} = require('./carta-servidor.cjs');
const model = require('./boni-model.cjs')(byId);
const {json, readBody} = require('./http-api.cjs');

module.exports = async function boni(request) {
  if (request.method === 'GET') return json({ok:true,mode:model.mode});
  if (request.method !== 'POST') return json({},405);
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type')||'')) return json({},400);
  let body;
  try {
    const raw = await readBody(request,12000);
    if (!raw) return json({},413);
    body = JSON.parse(raw.toString('utf8'));
  } catch {
    return json({},400);
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return json({},400);
  const {options, order, focus, previous, smallBite} = body;
  const catalogIds = (input, limit) => Array.isArray(input)
    ? [...new Set(input.filter(id => byId.has(id)))].slice(-limit) : [];
  const ordered = catalogIds(order,30);
  if (body.task === 'order') {
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (!message || message.length>300) return json({},400);
    if (!canInterpretOrder(message)) return json({lines:[]});
    const max=Number.isFinite(body.max)&&body.max>=0 ? body.max : null;
    const parsed=await model.parseOrder(message,mentionedOrderNames(message));
    const stated=statedOrderQuantities(message);
    const query=' '+presentationKey(message)+' ';
    const lines=parsed.map(({name,qty,size})=>({
      qty:stated.get(name)??qty,
      ids:[...byId.values()].filter(item=>item.name===name
        && (!size||!query.includes(' '+presentationKey(size)+' ')||item.size===size)
        && (!body.soft||!['Cervezas','Tarros','Whisky'].includes(item.group)||item.alcoholFree)
        && (max===null||item.price<=max)).map(item=>item.id)
    }));
    return json({lines:lines.every(line=>line.ids.length&&line.qty>=1&&line.qty<=20) ? lines : []});
  }
  if (body.task === 'chat') {
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (!message || message.length>400) return json({},400);
    const history = Array.isArray(body.history) ? body.history.slice(-10)
      .filter(turn => turn && ['cliente','boni'].includes(turn.rol) && typeof turn.texto === 'string')
      .map(({rol,texto}) => ({rol, texto:texto.slice(0,300)})) : [];
    const pedido = Array.isArray(body.order) ? body.order.slice(0,30)
      .filter(line => byId.has(line?.id) && Number.isInteger(line?.cantidad) && line.cantidad>0 && line.cantidad<=20) : [];
    const focus = byId.has(body.focus) ? body.focus : null;
    const pendiente = Array.isArray(body.pending) ? body.pending.slice(0,12).filter(line=>typeof line==='string').map(line=>line.slice(0,200)) : [];
    const valor = await model.chat(BoniPrompt.mensajes({mensaje:message, historial:history, pedido, ficha:focus, pendiente}));
    const resultado = BoniPrompt.validar(valor);
    return json(resultado ? {...resultado, fuente: model.mode==='ollama' ? 'IA local' : 'IA'} : {accion:null});
  }
  if (body.task === 'interpret') {
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (!message || message.length>300) return json({},400);
    const group = ['Para picar','Comida','Bebidas','Cervezas','Whisky','Postres'].includes(body.group) ? body.group : '';
    return json(await model.interpret({message, order:ordered, group}));
  }
  if (!Array.isArray(options) || !options.length || options.length>6 || !options.every(id=>byId.has(id))) {
    return json({},400);
  }
  const seen = catalogIds(previous,6);
  const excluded = new Set([...ordered,...seen].map(id => byId.get(id).name));
  const choices = [...new Set(options)].filter(id => !excluded.has(byId.get(id).name));
  if (!choices.length) return json({},422);
  return json(await model.suggest({
    options: choices, order: ordered, focus: byId.has(focus) ? focus : null,
    previous: seen, smallBite: smallBite === true
  }));
};
