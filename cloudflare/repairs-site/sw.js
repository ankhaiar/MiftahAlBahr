self.addEventListener('push', event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch {}
  event.waitUntil(self.registration.showNotification(data.title || 'Miftah Al Bahr', {
    body: data.body || 'Un incident a été mis à jour.',
    icon: './assets/miftah-app-icon-192.png',
    badge: './assets/miftah-app-icon-192.png',
    data: { url: data.url || './repairs.html' },
    tag: data.tag || 'miftah-repairs-update'
  }));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || './repairs.html', self.location.origin).href;
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clients => {
    const client = clients.find(item => item.url.startsWith(self.location.origin + '/MiftahAlBahr/'));
    if (client) return client.navigate(target).then(() => client.focus());
    return self.clients.openWindow(target);
  }));
});
