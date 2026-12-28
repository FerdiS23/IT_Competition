// Service worker SiagaGenang: halaman warga tetap terbuka saat internet mati.
// Data banjir terakhir disimpan terpisah oleh components/DataPublik.tsx.

const SIMPANAN = "siagagenang-v1";
const HALAMAN = ["/", "/peta", "/lapor", "/jemput", "/posko", "/panduan", "/kontak"];
const LEWATI = /^\/(admin|api|storage)(\/|$)/;
const BERKAS_TETAP = /^\/(_next\/static|_next\/image|ikon)\/?|\.(png|ico|woff2)$/;

// Menyimpan satu halaman beserta skrip, gaya, dan huruf yang dipakainya
async function simpanHalaman(simpanan, alamat) {
  const jawaban = await fetch(alamat, { cache: "reload" });
  if (!jawaban.ok) return;
  await simpanan.put(alamat, jawaban.clone());

  const berkas = new Set((await jawaban.text()).match(/\/_next\/static\/[^"'\\\s)<>]+/g) ?? []);
  for (const b of berkas) {
    if (await simpanan.match(b)) continue;
    const isi = await fetch(b);
    if (!isi.ok) continue;
    await simpanan.put(b, isi.clone());
    if (b.includes(".css")) {
      const huruf = (await isi.text()).match(/url\(([^)]+latin-[^)]+\.woff2)\)/g) ?? [];
      await Promise.allSettled(huruf.map((h) => simpanan.add(new URL(h.slice(4, -1).replace(/["']/g, ""), new URL(b, location.origin)).href)));
    }
  }
}

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(SIMPANAN).then((s) => Promise.allSettled([...HALAMAN.map((h) => simpanHalaman(s, h)), s.add("/logo-ikon.png")])));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((nama) => Promise.all(nama.filter((n) => n !== SIMPANAN).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

// Halaman: ambil yang terbaru, pakai simpanan bila internet mati
async function bukaHalaman(permintaan) {
  const simpanan = await caches.open(SIMPANAN);
  try {
    const jawaban = await fetch(permintaan);
    if (jawaban.ok) simpanan.put(permintaan, jawaban.clone());
    return jawaban;
  } catch {
    return (await simpanan.match(permintaan, { ignoreSearch: true })) ?? (await simpanan.match("/")) ?? Response.error();
  }
}

// Berkas bernama unik per versi: cukup diunduh sekali
async function bukaBerkas(permintaan) {
  const simpanan = await caches.open(SIMPANAN);
  const ada = await simpanan.match(permintaan);
  if (ada) return ada;
  const jawaban = await fetch(permintaan);
  if (jawaban.ok) simpanan.put(permintaan, jawaban.clone());
  return jawaban;
}

self.addEventListener("fetch", (e) => {
  const { request } = e;
  const alamat = new URL(request.url);
  if (request.method !== "GET" || alamat.origin !== location.origin || LEWATI.test(alamat.pathname)) return;

  if (request.mode === "navigate") e.respondWith(bukaHalaman(request));
  else if (BERKAS_TETAP.test(alamat.pathname)) e.respondWith(bukaBerkas(request));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: "window" }).then((jendela) => {
      const terbuka = jendela.find((j) => "focus" in j);
      return terbuka ? terbuka.focus() : self.clients.openWindow("/");
    }),
  );
});
