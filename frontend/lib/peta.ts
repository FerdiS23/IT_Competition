// ============================================================
// DATA PETA
// - Titik posko di bawah adalah POSISI SIMULASI
//   untuk demo, bukan lokasi sebenarnya. Ganti dengan koordinat asli
//   (atau data dari API Laravel) bila sudah tersedia.
// ============================================================

export type Koordinat = [number, number]; // [lintang, bujur]

export const POSISI_POSKO: Record<string, Koordinat> = {
  // K1 (Kantor Kelurahan) dan K3 (SDN Paccerakkang) belum ditandai: admin menandainya di Kelola Posko
  K2: [-5.13242, 119.52541], // Masjid Nurul Ikhlas, perkiraan
  K4: [-5.12873, 119.52343], // Masjid Ar Rahman, posisi dari OpenStreetMap
};

