"use client";

import { useEffect } from "react";
import { tampilkanNotifikasi } from "@/lib/notifikasi";
import { TINGKAT, type Peringatan } from "@/lib/peringatan";
import { baca, KUNCI, tulis, useSimpanan } from "@/lib/simpanan";
import { usePeringatanJalanku } from "./usePeringatanJalanku";

type TingkatTerakhir = { jalan: string; tingkat: Peringatan["tingkat"] };

// Mengirim notifikasi ketika kondisi jalan pilihan warga MEMBURUK. Tidak menampilkan apa pun.
export default function PemantauJalan() {
  const { jalan, peringatan, dariServer } = usePeringatanJalanku();
  const [aktif] = useSimpanan<boolean>(KUNCI.peringatan);

  const nama = jalan?.nama;
  const tingkat = peringatan?.tingkat;
  const judul = peringatan?.judul;
  const pesan = peringatan?.pesan;

  useEffect(() => {
    if (!dariServer || !nama || !tingkat || !judul || !pesan) return;
    const lama = baca<TingkatTerakhir>(KUNCI.tingkat);
    if (lama?.jalan === nama && lama.tingkat === tingkat) return;

    tulis(KUNCI.tingkat, { jalan: nama, tingkat });
    if (aktif && lama?.jalan === nama && TINGKAT[tingkat] > TINGKAT[lama.tingkat]) {
      tampilkanNotifikasi(judul, pesan);
    }
  }, [dariServer, nama, tingkat, judul, pesan, aktif]);

  return null;
}
