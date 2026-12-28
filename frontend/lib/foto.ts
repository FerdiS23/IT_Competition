// Foto kamera HP sering berukuran 5 sampai 10 MB. Foto diperkecil di HP sebelum dikirim,
// supaya tidak ditolak server dan tetap terkirim saat sinyal lemah.

const SISI_MAKS = 1600; // piksel, masih cukup jelas untuk diperiksa petugas
const CUKUP_KECIL = 600 * 1024;

export async function kecilkanFoto(file: File): Promise<File> {
  if (file.size <= CUKUP_KECIL) return file;
  try {
    const gambar = await createImageBitmap(file, { imageOrientation: "from-image" });
    const skala = Math.min(1, SISI_MAKS / Math.max(gambar.width, gambar.height));
    const kanvas = document.createElement("canvas");
    kanvas.width = Math.round(gambar.width * skala);
    kanvas.height = Math.round(gambar.height * skala);
    kanvas.getContext("2d")?.drawImage(gambar, 0, 0, kanvas.width, kanvas.height);
    gambar.close();

    const hasil = await new Promise<Blob | null>((selesai) => kanvas.toBlob(selesai, "image/jpeg", 0.82));
    if (!hasil || hasil.size >= file.size) return file;
    return new File([hasil], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file; // format tidak dikenali browser: kirim apa adanya
  }
}
