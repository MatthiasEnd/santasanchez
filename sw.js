const CACHE_NAME = 'lucky-sanchez-xmas-v25';
const PRECACHE = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css',
  './js/levels.js',
  './js/i18n.js',
  './js/storage.js',
  './js/assets.js',
  './js/music.js',
  './js/snow.js',
  './js/game.js',
  './js/app.js',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-512.png',
  './assets/icons/apple-touch-icon.png',
  './assets/sprites/santa_0.png',
  './assets/sprites/santa_1.png',
  './assets/sprites/santa_2.png',
  './assets/sprites/gift.png',
  './assets/sprites/chimney_closed.png',
  './assets/sprites/chimney_open.png',
  './assets/sprites/key.png',
  './assets/sprites/gingerbread.png',
  './assets/sprites/gluhwein.png',
  './assets/sprites/switch_red.png',
  './assets/sprites/switch_blue.png',
  './assets/sprites/pine.png',
  './assets/sprites/watchdog.png',
  './assets/sprites/house.png',
  './assets/sprites/candycane.png',
  './assets/sprites/santa_front.png',
  './assets/sprites/santa_front_1.png',
  './assets/sprites/santa_front_2.png',
  './assets/sprites/santa_front_3.png',
  './assets/sprites/tile_snow.png',
  './assets/sprites/tile_roof_dark.png',
  './assets/sprites/tile_brick_wall.png',
  './assets/bg/menu_bg.jpg',
  './assets/bg/submenu_bg.jpg',
  './assets/bg/merry_christmas.png',
  './assets/bg/santa_sanchez.png',
  './assets/ui/btn_primary.png',
  './assets/ui/btn_secondary.png',
  './assets/ui/btn_back.png',
  './assets/ui/btn_pause.png',
  './assets/ui/btn_settings.png',
  './assets/ui/hud_bar.png',
  './assets/ui/gluhwein_bar_frame.png',
  './assets/ui/card_parchment.png',
  './assets/ui/card_parchment_wide.png',
  './assets/ui/star_full.png',
  './assets/ui/star_empty.png',
  './assets/ui/lock.png',
  './assets/sprites/tile_ice.png',
  './assets/sprites/tile_cracked.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;

  const isCode = e.request.mode === 'navigate' || /\.(html|css|js|json)$/i.test(url.pathname);
  if (isCode) {
    e.respondWith(
      fetch(e.request)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            const key = e.request.mode === 'navigate' ? './index.html' : e.request;
            caches.open(CACHE_NAME).then((c) => c.put(key, copy));
          }
          return res;
        })
        .catch(() => caches.match(e.request.mode === 'navigate' ? './index.html' : e.request))
    );
    return;
  }

  e.respondWith(
    caches.match(e.request).then((cached) => cached || fetch(e.request).then((res) => {
      if (res && res.status === 200 && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(e.request, copy));
      }
      return res;
    }))
  );
});
