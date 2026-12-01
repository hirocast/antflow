// File: sw.js
// アントフロー 通知専用 Service Worker（fetch キャッシュは行わず、既存の更新検知をそのまま維持する）

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : '' };
  }

  const title = (typeof data.title === 'string' && data.title.trim())
    ? data.title.trim().slice(0, 80)
    : '🐜 アントフロー';
  const body = (typeof data.body === 'string' && data.body.trim())
    ? data.body.trim().slice(0, 220)
    : '新しいお知らせが届いたよ！タップしてあそぼう♪';
  const tag = (typeof data.tag === 'string' && data.tag.trim())
    ? data.tag.trim().slice(0, 48)
    : 'antflow-news';
  const url = (typeof data.url === 'string' && data.url.trim())
    ? data.url.trim()
    : './';

  const options = {
    body,
    icon: data.icon || './icon-192.png',
    badge: data.badge || './icon-192.png',
    tag,
    renotify: true,
    data: { url }
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const rawUrl = (event.notification.data && event.notification.data.url) || './';
  let targetUrl;
  try {
    const baseHref = new URL('./', self.location.href).href;
    const parsed = new URL(rawUrl, baseHref);
    targetUrl = parsed.origin === self.location.origin ? parsed.href : baseHref;
  } catch {
    targetUrl = new URL('./', self.location.href).href;
  }

  event.waitUntil((async () => {
    const scopeBase = new URL('./', self.location.href).href;
    const allClients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of allClients) {
      if (client.url && client.url.startsWith(scopeBase) && 'focus' in client) {
        try { await client.focus(); } catch {}
        if ('navigate' in client && rawUrl && rawUrl !== './') {
          try { await client.navigate(targetUrl); } catch {}
        }
        return;
      }
    }
    if (self.clients.openWindow) {
      await self.clients.openWindow(targetUrl);
    }
  })());
});
