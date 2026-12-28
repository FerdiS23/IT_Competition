"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError } from "@/lib/api";
import { apiPetugas } from "@/lib/admin";

// Mengambil data petugas dari API, dengan muat ulang manual dan (opsional) berkala
export function useData<T>(path: string | null, intervalMs?: number) {
  const [data, setData] = useState<T | null>(null);
  const [galat, setGalat] = useState<string | null>(null);
  const [memuat, setMemuat] = useState(true);

  const muatUlang = useCallback(async () => {
    if (!path) return;
    setMemuat(true);
    try {
      setData(await apiPetugas<T>(path));
      setGalat(null);
    } catch (err) {
      setGalat(err instanceof ApiError ? err.message : "Data tidak bisa dimuat.");
    } finally {
      setMemuat(false);
    }
  }, [path]);

  useEffect(() => {
    muatUlang();
    if (!intervalMs) return;
    const id = setInterval(muatUlang, intervalMs);
    return () => clearInterval(id);
  }, [muatUlang, intervalMs]);

  return { data, setData, galat, memuat, muatUlang };
}

export function pesanGalat(err: unknown) {
  if (err instanceof ApiError) {
    const pertama = err.errors ? Object.values(err.errors)[0]?.[0] : undefined;
    return pertama ?? err.message;
  }
  return "Terjadi kesalahan. Coba lagi.";
}
