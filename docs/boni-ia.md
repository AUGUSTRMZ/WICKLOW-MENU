# Bonifacio · Arquitectura del chat con IA

```
Comensal escribe ─► boni-chat.js
                     ├─ 1. Botones pendientes (elegir presentación, «Anotar pedido»): se resuelven al instante.
                     ├─ 2. Modelo de lenguaje (boni-ia.js) con el prompt de boni-prompt.js:
                     │     a) Claude dentro de la liga de claude.ai (capacidad «sample»).
                     │     b) /api/boni con task "chat" en Vercel o Node (BONI_PROVIDER, BONI_MODEL, BONI_API_URL, BONI_API_KEY).
                     │     Responde JSON: accion pedido | recomendar | platica, respuesta, lineas [{cantidad, ids}], productos [ids].
                     │     boni-prompt.js valida que cada id exista en la carta: el modelo no puede inventar productos ni precios.
                     └─ 3. Sin modelo o si falla: lector de la carta (boni-carta.js, orderRequest + claves).
```

- El modelo recibe la carta completa (ids, nombres, presentaciones, precios, claves y descripción), el pedido de la libreta, la propuesta sin confirmar y los últimos 10 turnos.
- Un pedido nunca se anota solo: Boni muestra el resumen con total y botones; si falta presentación o variedad, pregunta con botones.
- Precios, totales y avisos de alcohol los pone el código, no el modelo.
- Para producción en Vercel usa un modelo en la nube con salida JSON (por ejemplo vía Vercel AI Gateway) y `BONI_CHAT_TIMEOUT_MS` de 8000 a 10000. Un SLM local (Gemma 4 E2B) sirve para las tareas cortas, pero en CPU tarda demasiado con la carta completa.

## Clave de Claude con `.env`

1. Copia `.env.example` como `.env` en la raíz del proyecto (junto a `server.cjs`).
2. Pon tu clave en `BONI_API_KEY` (sale de console.anthropic.com > API Keys). Deja `BONI_PROVIDER=anthropic` y `BONI_MODEL=claude-haiku-5-5`.
3. `npm install` y luego `npm start`. Comprueba en http://127.0.0.1:8093/api/boni que diga `"mode":"anthropic"`.

`server.cjs` lee `.env` al arrancar (Node 20.12 o más nuevo). `.env` está en `.gitignore`: nunca lo subas.
En Vercel no se sube `.env`: agrega las mismas variables en Project Settings > Environment Variables y vuelve a desplegar.
Si la clave falta o la API falla, Boni sigue respondiendo con la carta.
