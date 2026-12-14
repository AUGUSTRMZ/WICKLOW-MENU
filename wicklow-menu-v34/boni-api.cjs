'use strict';
const {byId} = require('./carta-servidor.cjs');
const model = require('./boni-model.cjs')(byId);
const {json, readBody} = require('./http-api.cjs');

module.exports = async function boni(request) {
  if (request.method === 'GET') return json({ok:true,mode:model.mode});
  if (request.method !== 'POST') return json({},405);
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type')||'')) return json({},400);
  let body;
  try {
    const raw = await readBody(request,4000);
    if (!raw) return json({},413);
    body = JSON.parse(raw.toString('utf8'));
  } catch {
    return json({},400);
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return json({},400);
  const {options, order, focus} = body;
  if (!Array.isArray(options) || !options.length || options.length>6 || !options.every(id=>byId.has(id))) {
    return json({},400);
  }
  return json(await model.suggest({options, order, focus}));
};
