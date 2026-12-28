// Cat Translator service worker — "เน็ตก่อน แล้วค่อยใช้ของที่แคช" เพื่อให้ได้หน้าล่าสุดเสมอ
// เปลี่ยนเลขเวอร์ชันนี้ทุกครั้งที่อัปเดตไฟล์ เพื่อล้างแคชเก่าในมือถือ
const CACHE = 'cat-translator-v3';
const CORE = ['./', 'index.html', 'manifest.json'];

self.addEventListener('install', (e) => {
    self.skipWaiting();
    e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).catch(() => {}));
});

self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (e) => {
    const req = e.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    if (url.origin !== location.origin) return;          // ไฟล์จากเว็บอื่น (เช่น TensorFlow) ปล่อยผ่าน
    e.respondWith(
        fetch(req, { cache: 'no-cache' })
            .then((res) => {
                if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
                return res;
            })
            .catch(() => caches.match(req).then((hit) => hit || caches.match('index.html')))
    );
});
