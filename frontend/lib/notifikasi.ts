// Notifikasi di HP warga. Hanya bisa tampil selama SiagaGenang masih terbuka,
// termasuk ketika warga sedang membuka aplikasi lain.

export const notifikasiTersedia = () => typeof window !== "undefined" && "Notification" in window && window.isSecureContext;

export const notifikasiDiizinkan = () => notifikasiTersedia() && Notification.permission === "granted";

export async function mintaIzinNotifikasi(): Promise<boolean> {
  if (!notifikasiTersedia()) return false;
  return (await Notification.requestPermission()) === "granted";
}

export async function tampilkanNotifikasi(judul: string, pesan: string) {
  if (!notifikasiDiizinkan()) return;
  const isi = { body: pesan, icon: "/ikon/192.png", badge: "/ikon/192.png", tag: "siagagenang-jalanku", lang: "id" };
  try {
    // Chrome Android hanya mengizinkan notifikasi lewat service worker
    const pekerja = await navigator.serviceWorker?.getRegistration();
    if (pekerja) await pekerja.showNotification(judul, isi);
    else new Notification(judul, isi);
  } catch {
    /* peringatan tetap tampil di halaman */
  }
}
