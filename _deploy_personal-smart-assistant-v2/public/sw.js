// Smart Assistant Service Worker
// 缓存策略：Cache First for static assets, Network First for API

const CACHE_NAME = 'smart-assistant-v1';
const STATIC_CACHE = 'static-v1';
const API_CACHE = 'api-v1';

// 静态资源缓存列表
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable.png'
];

// 离线页面
const OFFLINE_URL = '/offline.html';

// ==================== 安装 ====================
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => {
      // 缓存静态资源，忽略失败
      return cache.addAll(STATIC_ASSETS).catch(() => {
        console.log('[SW] Some static assets failed to cache');
      });
    })
  );
  // 跳过等待，立即激活
  self.skipWaiting();
});

// ==================== 激活 ====================
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== STATIC_CACHE && name !== API_CACHE)
          .map((name) => caches.delete(name))
      );
    })
  );
  // 立即接管所有页面
  self.clients.claim();
});

// ==================== 请求拦截 ====================
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // 跳过非 GET 请求
  if (request.method !== 'GET') return;

  // 跳过 Chrome 扩展请求
  if (url.protocol === 'chrome-extension:') return;

  // API 请求：Network First 策略
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(networkFirst(request));
    return;
  }

  // 静态资源：Cache First 策略
  if (isStaticAsset(url.pathname)) {
    event.respondWith(cacheFirst(request));
    return;
  }

  // 页面请求：Network First + 离线回退
  if (request.mode === 'navigate') {
    event.respondWith(navigateFallback(request));
    return;
  }

  // 默认：Network First
  event.respondWith(networkFirst(request));
});

// ==================== 缓存策略 ====================

// Cache First：优先缓存，缓存没有再请求网络
async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(STATIC_CACHE);
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    // 返回离线占位
    return new Response('Offline', { status: 503, statusText: 'Service Unavailable' });
  }
}

// Network First：优先网络，网络失败用缓存
async function networkFirst(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(API_CACHE);
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    const cached = await caches.match(request);
    return cached || new Response(JSON.stringify({ error: 'offline' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// 页面导航回退：网络失败时返回离线页
async function navigateFallback(request) {
  try {
    const response = await fetch(request);
    return response;
  } catch (error) {
    const cached = await caches.match(OFFLINE_URL);
    if (cached) return cached;

    // 动态生成离线页面
    return new Response(`
      <!DOCTYPE html>
      <html lang="zh">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>离线 - 智能助手</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: -apple-system, BlinkMacSystemFont, sans-serif; background: #f8fafc; display: flex; align-items: center; justify-content: center; min-height: 100vh; }
          .container { text-align: center; padding: 2rem; }
          .icon { font-size: 4rem; margin-bottom: 1rem; }
          h1 { color: #1e293b; margin-bottom: 0.5rem; font-size: 1.5rem; }
          p { color: #64748b; margin-bottom: 1.5rem; line-height: 1.6; }
          button { background: #6366f1; color: white; border: none; padding: 0.75rem 2rem; border-radius: 0.5rem; font-size: 1rem; cursor: pointer; }
          button:hover { background: #4f46e5; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="icon">📡</div>
          <h1>网络已断开</h1>
          <p>部分功能可能不可用<br>已缓存的内容仍可访问</p>
          <button onclick="location.reload()">重新连接</button>
        </div>
      </body>
      </html>
    `, {
      headers: { 'Content-Type': 'text/html; charset=utf-8' }
    });
  }
}

// 判断是否为静态资源
function isStaticAsset(pathname) {
  const staticExtensions = ['.js', '.css', '.png', '.jpg', '.jpeg', '.gif', '.svg', '.ico', '.woff', '.woff2', '.ttf', '.eot'];
  return staticExtensions.some(ext => pathname.endsWith(ext));
}

// ==================== 推送通知 ====================
self.addEventListener('push', (event) => {
  if (!event.data) return;

  let data;
  try {
    data = event.data.json();
  } catch {
    data = { title: '智能助手', body: event.data.text() };
  }

  const options = {
    body: data.body || '你有一条新消息',
    icon: data.icon || '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    vibrate: [200, 100, 200],
    data: {
      url: data.url || '/',
      type: data.type || 'general'
    },
    actions: data.actions || []
  };

  event.waitUntil(
    self.registration.showNotification(data.title || '智能助手', options)
  );
});

// ==================== 通知点击 ====================
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const urlToOpen = event.notification.data?.url || '/';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      // 如果已有窗口，聚焦到它
      for (const client of clients) {
        if (client.url.includes(self.location.origin)) {
          client.navigate(urlToOpen);
          return client.focus();
        }
      }
      // 否则打开新窗口
      return self.clients.openWindow(urlToOpen);
    })
  );
});

// ==================== Background Sync ====================
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-messages') {
    event.waitUntil(syncPendingMessages());
  } else if (event.tag === 'sync-library') {
    event.waitUntil(syncLibraryFiles());
  }
});

async function syncPendingMessages() {
  // 同步离线期间积压的消息
  try {
    const clients = await self.clients.matchAll();
    clients.forEach((client) => {
      client.postMessage({ type: 'SYNC_COMPLETE', tag: 'messages' });
    });
  } catch (error) {
    console.error('[SW] Sync failed:', error);
  }
}

async function syncLibraryFiles() {
  try {
    const clients = await self.clients.matchAll();
    clients.forEach((client) => {
      client.postMessage({ type: 'SYNC_COMPLETE', tag: 'library' });
    });
  } catch (error) {
    console.error('[SW] Library sync failed:', error);
  }
}
