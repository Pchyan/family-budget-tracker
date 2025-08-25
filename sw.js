const CACHE_NAME = 'budget-app-cache-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/index.tsx',
  '/App.tsx',
  '/types.ts',
  '/constants.ts',
  '/components/BottomNav.tsx',
  '/components/Header.tsx',
  '/components/Icons.tsx',
  '/components/TransactionModal.tsx',
  '/components/TransactionListItem.tsx',
  '/components/BudgetCard.tsx',
  '/pages/DashboardPage.tsx',
  '/pages/TransactionsPage.tsx',
  '/pages/BudgetsPage.tsx',
  '/pages/AnalysisPage.tsx',
  '/pages/SettingsPage.tsx',
  '/services/database.ts',
  '/services/geminiService.ts',
  '/services/apiKeyService.ts',
  '/hooks/useDb.ts',
  '/manifest.json',
  '/icon-192x192.png',
  '/icon-512x512.png',
  // CDNs - Caching main entry points from importmap
  'https://cdn.tailwindcss.com',
  'https://unpkg.com/dexie@3.2.5/dist/dexie.js',
  'https://esm.sh/react@^19.1.1',
  'https://esm.sh/react-dom@^19.1.1/client',
  'https://esm.sh/@google/genai@^1.15.0',
  'https://esm.sh/dexie@^4.2.0',
  'https://esm.sh/dexie-react-hooks@^4.2.0'
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        // Use a separate request for CDN scripts to avoid CORS issues in some browsers
        const cdnRequests = urlsToCache
          .filter(url => url.startsWith('http'))
          .map(url => new Request(url, { mode: 'no-cors' }));
        const localUrls = urlsToCache.filter(url => !url.startsWith('http'));
        
        cache.addAll(cdnRequests);
        return cache.addAll(localUrls);
      })
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Cache hit - return response
        if (response) {
          return response;
        }
        // Clone the request because it's a stream and can only be consumed once.
        const fetchRequest = event.request.clone();
        return fetch(fetchRequest).then(
          response => {
            // Check if we received a valid response
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }

            // Clone the response because it's also a stream.
            const responseToCache = response.clone();
            caches.open(CACHE_NAME)
              .then(cache => {
                cache.put(event.request, responseToCache);
              });
            return response;
          }
        );
      })
  );
});

self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});
