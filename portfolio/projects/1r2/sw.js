/* Service worker сайта группы 1Р2 — офлайн-режим и установка как приложение */
const CACHE = 'group-1r2-v10';
const CORE = [
  './',
  './index.html',
  './student.html',
  './admin.html',
  './css/style.css',
  './css/admin.css',
  './js/script.js',
  './js/admin.js',
  './data/group-data.js',
  './manifest.webmanifest',
  './assets/favicon.svg',
  './assets/icons/pwa-192.png',
  './assets/icons/pwa-512.png',
  './assets/icons/apple-touch-icon.png',
  './assets/icons/phone.png',
  './assets/icons/mail.png',
  './assets/icons/vk.png',
  './assets/icons/telegram.png',
  './assets/icons/cake.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(CORE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const isNavigation = request.mode === 'navigate';
  const isFreshData = url.pathname.endsWith('/data/group-data.js') || url.pathname.endsWith('/group-data.js');

  if (isNavigation || isFreshData) {
    event.respondWith(
      fetch(request)
        .then(response => {
          const copy = response.clone();
          caches.open(CACHE).then(cache => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match(request).then(cached => cached || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;
      return fetch(request).then(response => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE).then(cache => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
