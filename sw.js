// Service worker de Repertorio IPU: permite instalar la app y abrirla aunque la señal sea mala.
// Las páginas y archivos propios se piden primero a la red (para ver siempre la última versión)
// y, si no hay conexión, se usa la copia guardada. Datos de Supabase y audios de Cloudflare no se tocan.
const CACHE = 'ipu-v1';
const BASE = ['./', 'index.html', 'config.js?v=3', 'logo.png', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  const propio = u.origin === location.origin, cdn = u.hostname === 'cdn.jsdelivr.net';
  if (r.method !== 'GET' || !(propio || cdn)) return;
  e.respondWith(fetch(r).then(res => {
    if (res.ok) { const copia = res.clone(); caches.open(CACHE).then(c => c.put(r, copia)); }
    return res;
  }).catch(() => caches.match(r, { ignoreSearch: r.mode === 'navigate' }).then(m => m || caches.match('index.html'))));
});
