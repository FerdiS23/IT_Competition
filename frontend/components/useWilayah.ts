"use client";

import { useEffect, useState } from "react";
import { api, type Wilayah } from "@/lib/api";

// Mengambil daftar RW dan RT dari API untuk pilihan di formulir
export function useWilayah() {
  const [wilayah, setWilayah] = useState<Wilayah[]>([]);
  const [gagal, setGagal] = useState(false);

  useEffect(() => {
    let aktif = true;
    api<Wilayah[]>("/wilayah")
      .then((data) => aktif && setWilayah(data))
      .catch(() => aktif && setGagal(true));
    return () => {
      aktif = false;
    };
  }, []);

  return { wilayah, gagal };
}
