const CACHE_NAME = 'kmks-hieronimus-v1';
const urlsToCache = [
  './index.html',
  './manifest.json'
];

// Install: simpan file ke cache
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      console.log('Cache dibuka');
      return cache.addAll(urlsToCache);
    })
  );
  self.skipWaiting();
});

// Activate: hapus cache lama
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames
          .filter(name => name !== CACHE_NAME)
          .map(name => caches.delete(name))
      );
    })
  );
  self.clients.claim();
});

// Fetch: ambil dari cache dulu, fallback ke network
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      // Kembalikan dari cache jika ada
      if (response) return response;

      // Jika tidak ada di cache, ambil dari network
      return fetch(event.request).then(networkResponse => {
        // Simpan response ke cache untuk berikutnya
        if (networkResponse && networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, responseClone);
          });
        }
        return networkResponse;
      });
    }).catch(() => {
      // Jika offline dan tidak ada cache, tampilkan halaman offline sederhana
      if (event.request.mode === 'navigate') {
        return caches.match('./index.html');
      }
    })
  );
});
