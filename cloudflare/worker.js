// Worker de Cloudflare para los atriles de Repertorio IPU.
// Sirve los archivos del bucket R2 a cualquiera (GET) y solo deja subir o borrar
// (PUT/DELETE) a quien la base de datos de Supabase reconozca como "editor".
// Necesita: binding R2 llamado ATRILES. SUPABASE_URL y SUPABASE_KEY (la clave publishable, que es pública)
// pueden ir como variables del Worker; si no, se usan las de abajo.
const SB_URL = 'https://vpfimdrtnrxejismabzg.supabase.co';
const SB_KEY = 'sb_publishable_eBTIXHlFCNnYHbyKHquR9g_ScrEOTgV';
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,HEAD,PUT,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'Authorization,Content-Type',
  'Access-Control-Expose-Headers': 'ETag,Content-Length',
  'Access-Control-Max-Age': '86400',
};
const resp = (body, status = 200, extra = {}) => new Response(body, { status, headers: { ...CORS, ...extra } });

async function esEditor(req, env) {
  const auth = req.headers.get('Authorization') || '';
  if (!/^Bearer\s+\S+$/.test(auth)) return false;
  const r = await fetch((env.SUPABASE_URL || SB_URL) + '/rest/v1/rpc/mi_rol', {
    method: 'POST',
    headers: { apikey: env.SUPABASE_KEY || SB_KEY, Authorization: auth, 'Content-Type': 'application/json' },
    body: '{}',
  });
  return r.ok && (await r.json()) === 'editor';
}

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return resp(null, 204);
    const key = decodeURIComponent(new URL(req.url).pathname.slice(1));

    if (req.method === 'GET' || req.method === 'HEAD') {
      if (!key) return resp('Atriles IPU', 200, { 'Content-Type': 'text/plain' });
      if (key === '_uso') { // espacio usado en el bucket
        let bytes = 0, files = 0, cursor;
        do {
          const l = await env.ATRILES.list({ cursor, limit: 1000 });
          for (const o of l.objects) { bytes += o.size; files++; }
          cursor = l.truncated ? l.cursor : undefined;
        } while (cursor);
        return resp(JSON.stringify({ bytes, files }), 200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      }
      const obj = await env.ATRILES.get(key);
      if (!obj) return resp('No existe', 404);
      const h = new Headers(CORS);
      obj.writeHttpMetadata(h);
      h.set('ETag', obj.httpEtag);
      h.set('Cache-Control', 'public, max-age=31536000, immutable');
      return new Response(req.method === 'HEAD' ? null : obj.body, { headers: h });
    }

    if (req.method === 'PUT' || req.method === 'DELETE') {
      if (!/^[\w-]+\/[\w-]+\/[\w.-]+$/.test(key)) return resp('Ruta no válida', 400);
      if (!(await esEditor(req, env))) return resp('Solo los editores pueden cambiar atriles', 403);
      if (req.method === 'DELETE') { await env.ATRILES.delete(key); return resp('ok'); }
      await env.ATRILES.put(key, req.body, {
        httpMetadata: { contentType: req.headers.get('Content-Type') || 'application/octet-stream' },
      });
      return resp('ok', 201);
    }
    return resp('Método no permitido', 405);
  },
};
