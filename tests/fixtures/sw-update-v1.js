const VERSION = 'v1';
self.addEventListener('install', event => event.waitUntil(Promise.resolve()));
self.addEventListener('message', event => {
  if (event.data === 'version' && event.ports[0]) event.ports[0].postMessage(VERSION);
});
