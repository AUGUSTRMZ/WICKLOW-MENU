'use strict';

function json(body, status = 200) {
  return Response.json(body, {status, headers:{'Cache-Control':'no-store'}});
}

async function readBody(request, limit) {
  if (!request.body) return Buffer.alloc(0);
  const reader = request.body.getReader();
  const chunks = [];
  let bytes = 0;
  try {
    for (;;) {
      const {done,value} = await reader.read();
      if (done) return Buffer.concat(chunks,bytes);
      bytes += value.byteLength;
      if (bytes > limit) {
        void reader.cancel().catch(()=>{});
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
}

module.exports = {json, readBody};
