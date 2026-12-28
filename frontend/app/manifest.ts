import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SiagaGenang · Siaga Banjir Kodam III dan Buka Mata",
    short_name: "SiagaGenang",
    description: "Peringatan banjir per lorong, posko, dan jemput evakuasi di BTN Kodam III dan Perumahan Buka Mata.",
    lang: "id",
    start_url: "/",
    display: "standalone",
    background_color: "#061A2F",
    theme_color: "#0A2440",
    icons: [
      { src: "/ikon/192.png", sizes: "192x192", type: "image/png" },
      { src: "/ikon/512.png", sizes: "512x512", type: "image/png" },
      { src: "/ikon/512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Minta jemput", url: "/jemput" },
      { name: "Lapor genangan", url: "/lapor" },
    ],
  };
}
