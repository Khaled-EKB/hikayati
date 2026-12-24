// Lets the public version open without internet. The build fills in FILES and VERSION.
const VERSION = '__VERSION__', FILES = __FILES__

// no-cache: an older page kept by the browser must not be stored beside the new files.
self.addEventListener('install', (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((file) => new Request(file, { cache: 'no-cache' }))))))
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
))
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return
  const kept = () => caches.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreVary: true, ignoreSearch: true })
  // The page itself comes fresh when there is internet; everything else never changes under its name.
  e.respondWith(e.request.mode === 'navigate'
    ? fetch(e.request).catch(async () => (await kept()) ?? Response.error())
    : kept().then((hit) => hit ?? fetch(e.request)))
})
self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((open) => (open[0] ? open[0].focus() : self.clients.openWindow('./'))))
})
