// NatalZou! — service worker v19 (PWA). Cache dos arquivos locais; Firebase continua online.
//
// Como as atualizações chegam (v19):
// - O HTML (index.html / navegação) é network-first: nunca é servido velho,
//   porque é ele que aponta para os arquivos da versão nova.
// - Os demais arquivos são cache-first pela URL COMPLETA, com o ?v= valendo:
//   app.js?v=13 e app.js?v=12 são entradas diferentes no cache, então a
//   versão na URL fura o cache. (Antes, o match ignorava a query da URL
//   e devolvia o arquivo velho mesmo depois da atualização.)
// - O cache tem o nome da versão (natalzou-v47): ao publicar uma versão nova
//   o activate apaga os caches antigos. O service worker novo assume sozinho
//   (skipWaiting + clients.claim) e o app recarrega a página uma vez quando o
//   controle troca (ver app.js, bloco de atualização do PWA).
const CACHE = 'natalzou-v47';
const VERSION = '47';
const FILES = ['./', 'index.html', 'manifest.json', 'style.css?v=' + VERSION, 'app.js?v=' + VERSION, 'quiz-questions.js?v=' + VERSION, 'quiz-questions-bible.js?v=' + VERSION, 'quiz-questions-emoji.js?v=' + VERSION, 'quiz-questions-emoji-bible.js?v=' + VERSION, 'firebase-config.js?v=' + VERSION];
function isHTMLRequest(request, url) {
  return request.mode === 'navigate' || url.pathname === '/' || url.pathname.endsWith('/') || url.pathname.endsWith('index.html');
}
self.addEventListener('install', e => {
  // Pré-cache com melhor esforço: um arquivo falho não pode travar a
  // instalação (e a atualização) do service worker novo.
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// O app pede para o service worker em espera assumir quando o usuário toca
// em "Atualizar agora" no aviso de nova versão.
self.addEventListener('message', e => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  // Só o cache local: Firebase (googleapis / firebaseio) sempre vai à rede.
  if (url.origin !== self.location.origin) return;
  if (isHTMLRequest(e.request, url)) {
    // HTML: network-first — busca a versão nova e guarda uma cópia; sem rede,
    // cai para o cache (e, em último caso, para o index.html em cache).
    e.respondWith(
      fetch(e.request).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
        return res;
      }).catch(() => caches.match(e.request).then(hit => hit || caches.match('index.html')))
    );
    return;
  }
  // Demais arquivos locais: cache-first pela URL completa (o ?v= faz parte
  // da chave). Em falta, busca na rede e guarda; sem rede, tenta o cache.
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(e.request)))
  );
});
