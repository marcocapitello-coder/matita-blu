/* Funziona senza rete: risponde dalla copia salvata. A ogni modifica dei file va cambiato il numero in COPIA:
   il telefono scarica tutto da capo e la pagina aperta si ricarica da sola, così non si vede mai una versione vecchia o mista. */
const COPIA = "matitablu-31";
const FILE = ["./", "index.html", "stile.css", "dati.js", "retroscena.js", "schede.js", "analisi.js", "difficili.js", "video.js", "lezioni1.js", "lezioni2.js", "lezioni3.js", "lezioni4.js", "lezioni5.js", "parole-prof.js", "quizvideo.js", "oltre.js", "oltre2.js", "oltre3.js", "oltre4.js", "coppie.js", "perche.js", "verbi.js", "verdi.js", "verdi-fondo1.js", "verdi-fondo2.js", "verdi-brani1.js", "verdi-brani2.js", "verdi-brani3.js", "app.js", "manifest.webmanifest", "icona-180.png", "icona-192.png", "icona-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(COPIA).then(c => c.addAll(FILE.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil((async () => {
  const vecchie = (await caches.keys()).filter(x => x.startsWith("matitablu-") && x !== COPIA);
  await Promise.all(vecchie.map(x => caches.delete(x)));
  await self.clients.claim();
  if (vecchie.length) for (const p of await self.clients.matchAll({ type: "window" })) p.navigate(p.url).catch(() => {});
})()));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(COPIA).then(async c => await c.match(e.request, { ignoreSearch: true }) || fetch(e.request)));
});
