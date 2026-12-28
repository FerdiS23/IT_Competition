"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { AreaGenang } from "@/lib/zona";

// Mengambil daftar area/jalan beserta Zona Genang-nya
export function useAreaGenang() {
  const [area, setArea] = useState<AreaGenang[]>([]);
  const [gagal, setGagal] = useState(false);

  useEffect(() => {
    let aktif = true;
    api<AreaGenang[]>("/area-genang")
      .then((data) => aktif && setArea(data))
      .catch(() => aktif && setGagal(true));
    return () => {
      aktif = false;
    };
  }, []);

  return { area, gagal };
}
