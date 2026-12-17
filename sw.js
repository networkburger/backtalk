const cacheName = 'backtalk-v14'
const assets = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './storage.js',
  './sounds.js',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './dm-sans.woff2',
]
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(assets)))
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith('backtalk-') && key !== cacheName)
          await caches.delete(key)
      }
      await self.clients.claim()
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return
  event.respondWith(
    (async () => {
      const cache = await caches.open(cacheName)
      return (
        (await cache.match(event.request, { ignoreSearch: true })) ||
        fetch(event.request)
      )
    })(),
  )
})
