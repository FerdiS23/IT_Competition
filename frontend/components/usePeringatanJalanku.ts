"use client";

import { hitungPeringatan } from "@/lib/peringatan";
import { KUNCI, useSimpanan } from "@/lib/simpanan";
import { useDataPublik } from "./DataPublik";

// Jalan yang dipilih warga (tersimpan di HP) beserta peringatannya saat ini
export function usePeringatanJalanku() {
  const { sumber, AREA, GENANGAN, STATUS_UTAMA, ZONA_RW } = useDataPublik();
  const [nama, pilihJalan] = useSimpanan<string>(KUNCI.jalanku);

  const jalan = AREA.find((a) => a.nama === nama) ?? null;
  const status = ZONA_RW.find((z) => z.rw === jalan?.rw)?.status ?? STATUS_UTAMA;

  return {
    jalan,
    pilihJalan,
    genangan: GENANGAN.find((g) => g.area === jalan?.nama),
    peringatan: jalan ? hitungPeringatan(jalan, AREA, GENANGAN, status) : null,
    dariServer: sumber === "server",
  };
}
