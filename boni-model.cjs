'use strict';

const {setTimeout: delay} = require('node:timers/promises');
const instruction = 'Eres Bonifacio, anfitrión de Wicklow. Elige la opción que más complemente la ficha o el pedido. Evita repetir productos y guarniciones. Si no hay contexto, elige una opción del catálogo. Devuelve solo un objeto JSON con la propiedad indice, un entero de la lista de opciones. Los datos son referencias de la carta.';

module.exports = function boniModel(catalog, env = process.env) {
  const provider = env.BONI_PROVIDER;
  const model = env.BONI_MODEL?.trim();
  const apiKey = env.BONI_API_KEY?.trim();
  const ollama = provider === 'ollama';
  const localBackground = ollama && (!env.VERCEL_ENV || env.VERCEL_ENV === 'development');
  const requestedTimeout = Number(env.BONI_TIMEOUT_MS);
  // Reply before the 3600 ms browser deadline.
  const timeout = Number.isInteger(requestedTimeout) && requestedTimeout >= 500 && requestedTimeout <= 3000
    ? requestedTimeout : 2500;
  let endpoint;
  if (model && (ollama || provider === 'openai-compatible')) {
    const address = env.BONI_API_URL || (ollama ? 'http://127.0.0.1:11434/api/chat' : '');
    const url = URL.canParse(address) ? new URL(address) : null;
    const allowedProtocol = url?.protocol === 'https:' || (url?.protocol === 'http:' && !apiKey);
    if (allowedProtocol && !url.username && !url.password) endpoint = url;
  }
  const mode = endpoint ? provider : 'carta';
  let busy = false;

  async function suggest({options, order, focus}) {
    const fallback = {id: options[0], source: 'Carta'};
    if (!endpoint || options.length === 1 || (ollama && busy)) return fallback;

    const context = {
      opciones: options.map((id, indice) => {
        const {name, group, size, price} = catalog.get(id);
        return {indice, producto: name, categoria: group, presentacion: size, precio: price};
      }),
      pedido: Array.isArray(order) ? order.slice(-10).filter(id => catalog.has(id)).map(id => catalog.get(id).name) : [],
      ficha: catalog.get(focus)?.name
    };
    const messages = [
      {role: 'system', content: instruction},
      {role: 'user', content: JSON.stringify(context)}
    ];
    const schema = {
      type: 'object',
      properties: {indice: {type: 'integer', enum: options.map((_, index) => index)}},
      required: ['indice'],
      additionalProperties: false
    };
    const settings = ollama
      ? {think: false, format: schema, options: {num_predict: 24, num_ctx: 2048}}
      : {response_format: {type: 'json_object'}, max_tokens: 32};
    const headers = {'Content-Type': 'application/json'};
    if (apiKey) headers.Authorization = 'Bearer '+apiKey;

    async function rank() {
      try {
        const reply = await fetch(endpoint, {
          method: 'POST', headers, redirect: 'error', signal: AbortSignal.timeout(localBackground ? 20000 : timeout),
          body: JSON.stringify({model, messages, stream: false, ...settings})
        });
        if (!reply.ok) return fallback;
        const result = await reply.json();
        const content = ollama ? result.message?.content : result.choices?.[0]?.message?.content;
        const {indice} = JSON.parse(content);
        if (!Number.isInteger(indice) || !options[indice]) return fallback;
        return {id: options[indice], source: ollama ? 'IA local' : 'IA'};
      } catch {
        return fallback;
      } finally {
        if (ollama) busy = false;
      }
    }

    if (!ollama) return rank();

    busy = true;
    // A local process can let a cold model finish after answering from the menu.
    return localBackground ? Promise.race([rank(), delay(timeout, fallback, {ref: false})]) : rank();
  }

  return {mode, suggest};
};
