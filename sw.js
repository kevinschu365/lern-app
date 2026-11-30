/* Lernwelt – Service Worker
   Strategie "erst Netz, dann Cache": Ist Internet da, kommt IMMER die aktuelle
   Version von GitHub. Nur offline wird die zuletzt geladene Version genommen.
   - Seite und Dateien liegen je genau einmal im Cache (alte ?v=-Stände werden entfernt),
     sonst mischen sich offline alte und neue Dateien.
   - Beim Installieren werden alle in index.html eingebundenen Dateien vorab geladen.
   - Große Mediendateien (Audio, Video, PDF) werden nicht zwischengespeichert. */

const CACHE = "lernwelt-v2";
const SKIP = /\.(mp4|m4a|mp3|wav|webm|mov|pdf)$/i;
const START = new URL("index.html", self.registration.scope).href;

/* "/", "/index.html" und "/index.html?x" sind dieselbe Seite. */
function cacheKey(request) {
  const url = new URL(request.url);
  const scope = new URL(self.registration.scope).pathname;
  return url.pathname === scope || url.pathname === `${scope}index.html` ? START : request.url;
}

async function store(key, response) {
  const cache = await caches.open(CACHE);
  await cache.put(key, response);
  const path = new URL(key).pathname;
  const keys = await cache.keys();
  await Promise.all(keys.filter((k) => new URL(k.url).pathname === path && k.url !== key).map((k) => cache.delete(k)));
}

async function precache() {
  const page = await fetch(START, { cache: "no-cache" });
  if (!page.ok) throw new Error("index.html nicht ladbar");
  const html = await page.text();
  const files = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)]
    .map((m) => new URL(m[1], START))
    .filter((u) => u.origin === self.location.origin && !SKIP.test(u.pathname));
  const loaded = await Promise.all(
    files.map(async (u) => {
      const response = await fetch(u.href, { cache: "no-cache" });
      if (!response.ok) throw new Error(`${u.pathname} nicht ladbar`);
      /* Sofort ganz einlesen: ungelesene Antworten blockieren sonst die übrigen Verbindungen. */
      const body = await response.blob();
      return [u.href, new Response(body, { status: 200, headers: { "Content-Type": response.headers.get("Content-Type") || body.type } })];
    })
  );
  for (const [href, response] of loaded) await store(href, response);
  await store(START, new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } }));
}

self.addEventListener("install", (event) => {
  /* Schlägt das Vorladen fehl, läuft die App online trotzdem weiter. */
  event.waitUntil(precache().catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.match(START))
      .then((ready) => (ready ? caches.keys() : []))
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("lernwelt-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (SKIP.test(url.pathname) || request.headers.has("range")) return;
  const key = cacheKey(request);

  /* Die Seite selbst immer beim Server prüfen, sonst liefert der Browser bis zu 10 Minuten den alten Stand. */
  const load = request.mode === "navigate" ? fetch(request.url, { cache: "no-cache" }) : fetch(request);
  event.respondWith(
    load
      .then((response) => {
        if (response.ok && response.status === 200) event.waitUntil(store(key, response.clone()).catch(() => {}));
        return response;
      })
      .catch(async () => {
        const cache = await caches.open(CACHE);
        const hit = (await cache.match(key)) || (await cache.match(key, { ignoreSearch: true }));
        if (hit) return hit;
        if (request.mode === "navigate") {
          const page = await cache.match(START);
          if (page) return page;
        }
        return Response.error();
      })
  );
});
