const name = "oyako-v73";
const files = ["./","./index.html","./style.css?v=69","./app.js?v=69","./videos.json?v=54","./app.webmanifest","./favicon.ico","./icon.svg","./pictures.jpg","./pocket-hero.jpg","./felt-cards.jpg","./donuts.mp4","./shapes.mp4","./more-pictures.jpg","./kana-ri.mp4","./wash-hands.mp4","./balloons.mp4","./seed-story.mp4"];
files.push("./synapusyu-shimajiro.html","./about.html","./ouchieigo.html","./hamigaki.html","./outing.html","./no-related.html","./counting.html","./shapes.html","./colors.html","./finish.html","./privacy.html","./reading.css","./reading.css?v=47","./reading.css?v=48");
files.push("./apple-touch-icon.png","./icon-192.png","./icon-512.png");
files.push("./plays-1.jpg","./plays-2.jpg","./plays-3.jpg");
self.addEventListener("install", event => event.waitUntil(caches.open(name).then(cache => cache.addAll(files))));
self.addEventListener("activate", event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith("oyako-") && key !== name).map(key => caches.delete(key))))));
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const reqUrl = new URL(request.url);
  const scopeUrl = new URL(self.registration.scope);
  if (request.mode === "navigate" && reqUrl.origin === scopeUrl.origin) {
    const cleanHref = reqUrl.origin + reqUrl.pathname;
    const isRoot = reqUrl.pathname === scopeUrl.pathname || reqUrl.pathname === scopeUrl.pathname + "index.html";
    const matched = isRoot
      ? scopeUrl.href
      : files.map(f => new URL(f, self.registration.scope).href).find(u => u === cleanHref);
    if (matched) {
      event.respondWith(fetch(request).catch(() => cachedResponse(new Request(matched))));
      return;
    }
  }
  if (!files.some(file => new URL(file,self.registration.scope).href === request.url)) return;
  event.respondWith(fetch(request).catch(() => cachedResponse(request)));
});

async function cachedResponse(request) {
  const cache = await caches.open(name);
  const cached = await cache.match(request.url);
  if (!cached) return Response.error();

  const range = /^bytes=(\d*)-(\d*)$/i.exec(request.headers.get("Range") ?? "");
  if (!range || !(range[1] || range[2]) || request.headers.has("If-Range") || !request.url.endsWith(".mp4") || cached.status !== 200) return cached;

  const media = await cached.blob();
  const start = range[1] ? Number(range[1]) : Math.max(0,media.size-Number(range[2]));
  const end = range[1] && range[2] ? Math.min(media.size-1,Number(range[2])) : media.size-1;
  if (start >= media.size || end < start) {
    return new Response(null,{status:416,headers:{"Content-Range":`bytes */${media.size}`}});
  }
  return new Response(media.slice(start,end+1),{
    status:206,
    headers:{
      "Accept-Ranges":"bytes",
      "Content-Range":`bytes ${start}-${end}/${media.size}`,
      "Content-Length":String(end-start+1),
      "Content-Type":cached.headers.get("Content-Type") ?? "video/mp4"
    }
  });
}
