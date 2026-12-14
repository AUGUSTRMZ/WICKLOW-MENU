import http from '../http-api.cjs';

const {json, readBody} = http;
const routes = new Map([
  ['turnos',['GET','POST']], ['personal',['GET','POST']], ['qr',['GET']],
  ['sesion',['GET']], ['comanda',['GET','POST']]
]);
const backendUrl = process.env.WICKLOW_MESAS_URL || '';
const endpoint = URL.canParse(backendUrl) ? new URL(backendUrl) : null;
const loopbackInDevelopment = !process.env.VERCEL_ENV || process.env.VERCEL_ENV === 'development';
const allowed = endpoint && !endpoint.username && !endpoint.password &&
  (endpoint.protocol === 'https:' || (loopbackInDevelopment && endpoint.protocol === 'http:' &&
    ['127.0.0.1','localhost','[::1]'].includes(endpoint.hostname)));

async function mesas(request) {
  const url = new URL(request.url);
  const operation = url.pathname.match(/^\/api\/mesas\/([^/]+)$/)?.[1] || url.searchParams.get('operation');
  const methods = routes.get(operation);
  if (!methods) return json({},404);
  if (!methods.includes(request.method)) return json({},405);
  if (!allowed || endpoint.origin === url.origin) return json({error:'Servicio de mesas sin configurar.'},503);

  const target = new URL('/api/mesas/'+operation,endpoint);
  for (const key of ['mesa','qr','id']) {
    if (url.searchParams.has(key)) target.searchParams.set(key,url.searchParams.get(key));
  }
  const headers = new Headers();
  for (const key of ['authorization','content-type']) {
    if (request.headers.has(key)) headers.set(key,request.headers.get(key));
  }
  try {
    const body = request.method === 'POST' ? await readBody(request,12000) : undefined;
    if (body === null) return json({error:'Solicitud demasiado larga.'},413);
    const upstream = await fetch(target,{
      method:request.method, headers, body, redirect:'error',signal:AbortSignal.timeout(5000)
    });
    return new Response(upstream.body,{
      status:upstream.status,headers:{
        'Content-Type':upstream.headers.get('content-type') || 'application/json',
        'Cache-Control':'no-store'
      }
    });
  } catch {
    return json({error:'No se pudo conectar con el servicio de mesas.'},502);
  }
}

export const GET = mesas;
export const POST = mesas;
