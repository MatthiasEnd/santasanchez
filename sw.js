const CACHE_NAME = 'lucky-sanchez-xmas-v66';

// Without these the game cannot start offline: install fails if one is missing
const CORE = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css',
  './js/levels.js',
  './levels/01.js',
  './levels/02.js',
  './levels/03.js',
  './levels/04.js',
  './levels/05.js',
  './levels/06.js',
  './levels/07.js',
  './levels/08.js',
  './levels/09.js',
  './levels/10.js',
  './levels/11.js',
  './levels/12.js',
  './levels/13.js',
  './levels/14.js',
  './levels/15.js',
  './levels/16.js',
  './levels/17.js',
  './levels/18.js',
  './levels/19.js',
  './levels/20.js',
  './levels/21.js',
  './levels/22.js',
  './levels/23.js',
  './levels/24.js',
  './js/i18n.js',
  './js/storage.js',
  './js/assets.js',
  './js/music.js',
  './js/snow.js',
  './js/game.js',
  './js/app.js',
];

// Artwork: a single missing file must never block the whole install
const ARTWORK = [
  './assets/icons/icon-192.png',
  './assets/sprites/santa_0.png',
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
  './assets/sprites/new_santa_walk/santa_0.png',
  './assets/sprites/new_santa_walk/santa_1.png',
  './assets/sprites/new_santa_walk/santa_2.png',
  './assets/sprites/new_santa_walk/santa_3.png',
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
  './assets/ui/btn_sound_on.png',
  './assets/ui/btn_sound_off.png',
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
  e.waitUntil(
    caches.open(CACHE_NAME)
      .then((c) => Promise.all([
        c.addAll(CORE),
        ...ARTWORK.map((url) => c.add(url).catch(() => console.warn('Not cached:', url))),
      ]))
      .then(() => self.skipWaiting())
  );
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
      fetch(e.request, { cache: 'no-cache' })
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
