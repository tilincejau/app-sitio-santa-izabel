/* Guarda o app no celular para abrir mesmo sem internet. Ao mudar qualquer arquivo do app, aumente o número da versão. */
const VERSAO = 'sitio-v47';
const ARQUIVOS = ['./', 'index.html', 'style.css', 'script.js', 'logo.png', 'icone-192.png', 'icone-512.png', 'manifest.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Com internet: busca sempre a versão nova (e guarda). Sem internet: abre o que está guardado.
// Assim uma atualização aparece já na próxima abertura do app, sem precisar abrir duas vezes.
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // chamadas ao Google não passam por aqui
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then(r => {
      if (r.ok) { const copia = r.clone(); caches.open(VERSAO).then(c => c.put(e.request, copia)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(hit => hit || caches.match('index.html')))
  );
});
