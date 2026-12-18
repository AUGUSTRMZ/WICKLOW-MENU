// Bonifacio · conexión con el modelo de lenguaje.
// Orden: 1) Claude dentro de la liga de claude.ai (capacidad «sample»), 2) el servidor de Wicklow
// en /api/boni (Vercel con BONI_PROVIDER), 3) nada: el chat sigue con el lector de la carta.
(() => {
  'use strict';
  let sample = null, servidor = true;
  const listo = (async () => {
    try {
      // window.claude solo existe dentro de claude.ai; puede tardar en aparecer.
      for (let i = 0; i < 20 && !window.claude?.use; i++) await new Promise(r => setTimeout(r, 150));
      if (window.claude?.use) sample = await Promise.race([window.claude.use('sample'), new Promise(r => setTimeout(() => r(null), 8000))]);
    } catch { sample = null; }
  })();

  async function preguntar(ctx) {
    await listo;
    const {sistema, usuario} = BoniPrompt.mensajes(ctx);
    if (sample) {
      try {
        const valor = await sample.json([{role: 'user', content: sistema + '\n\n' + usuario}], {modelTier: 'quick', cache: false});
        const resultado = BoniPrompt.validar(valor);
        if (resultado) return {...resultado, fuente: 'IA'};
      } catch (error) {
        if (error?.code === 'not_granted') sample = null;
      }
    }
    if (servidor && location.protocol !== 'file:') {
      try {
        const r = await fetch('/api/boni', {
          method: 'POST', headers: {'Content-Type': 'application/json'}, signal: AbortSignal.timeout(9000),
          body: JSON.stringify({task: 'chat', message: ctx.mensaje, history: ctx.historial, order: ctx.pedido, focus: ctx.ficha, pending: ctx.pendiente})
        });
        if (r.status === 404 || r.status === 405) servidor = false;
        const valor = r.ok ? await r.json() : null;
        const resultado = valor?.accion ? BoniPrompt.validar(valor) : null;
        if (resultado) return {...resultado, fuente: valor.fuente || 'IA'};
      } catch { /* Sin servidor: el chat sigue con la carta. */ }
    }
    return null;
  }
  globalThis.BoniIA = {preguntar, listo};
})();
