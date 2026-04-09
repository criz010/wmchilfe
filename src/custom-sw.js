// Extend the Angular NGSW with background sync support
importScripts('./ngsw-worker.js');

self.addEventListener('sync', function (event) {
  if (event.tag === 'sync-locations') {
    event.waitUntil(
      self.clients
        .matchAll({ includeUncontrolled: true, type: 'window' })
        .then(function (clients) {
          clients.forEach(function (client) {
            client.postMessage({ type: 'SYNC_LOCATIONS' });
          });
        })
    );
  }
});
