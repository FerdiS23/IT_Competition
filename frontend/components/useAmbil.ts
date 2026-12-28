"use client";

import { useEffect, useState } from "react";
import { api, type Wilayah } from "@/lib/api";
import type { AreaGenang } from "@/lib/zona";

// Mengambil satu daftar dari API publik, sekali saat komponen dibuka
function useDaftar<T>(path: string) {
  const [daftar, setDaftar] = useState<T[]>([]);
  const [gagal, setGagal] = useState(false);

  useEffect(() => {
    let aktif = true;
    api<T[]>(path)
      .then((data) => aktif && setDaftar(data))
      .catch(() => aktif && setGagal(true));
    return () => {
      aktif = false;
    };
  }, [path]);

  return { daftar, gagal };
}

// RW beserta RT-nya, untuk pilihan di formulir
export const useWilayah = () => useDaftar<Wilayah>("/wilayah");

// Jalan beserta Zona Genang-nya
export const useAreaGenang = () => useDaftar<AreaGenang>("/area-genang");
