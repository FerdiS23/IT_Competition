import { notFound } from "next/navigation";

// Login petugas dipindahkan ke /admin supaya tidak terlihat oleh warga.
export default function Halaman() {
  notFound();
}
