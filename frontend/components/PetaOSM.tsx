"use client";

// Peta OpenStreetMap (Leaflet) yang berfokus pada perumahan BTN Kodam III.
// Dimuat hanya di browser lewat next/dynamic dengan ssr: false (lihat PetaRingkas.tsx).

import "leaflet/dist/leaflet.css";
import { Fragment, useEffect } from "react";
import L from "leaflet";
import { CircleMarker, MapContainer, Marker, Polygon, Polyline, TileLayer, Tooltip, useMap } from "react-leaflet";
import { GARIS_KODAM, KOTIPA_RAYA, LORONG_KOTIPA, SUNGAI_KODAM } from "@/lib/kodam";
import { POSISI_POSKO, type Koordinat } from "@/lib/peta";
import { HEX_ZONA, LABEL_ZONA, MULAI_ZONA } from "@/lib/zona";
import { useDataPublik } from "./DataPublik";

export type LapisanPeta = {
  zona: boolean;
  genangan: boolean;
  posko: boolean;
};

type Props = {
  aktif: LapisanPeta;
  onPilih: (judul: string, keterangan: string, status?: string, warna?: string) => void;
  tinggi?: string; // kelas Tailwind untuk tinggi peta
};

// Area di luar perumahan dibuat pudar supaya perhatian tertuju ke Kodam III
const LUAR: Koordinat[] = [[-5.3, 119.3], [-5.3, 119.7], [-5.0, 119.7], [-5.0, 119.3]];
const BATAS_TAMPIL = L.latLngBounds(GARIS_KODAM);

const ikonPosko = L.divIcon({
  className: "",
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  html: `<div style="width:32px;height:32px;border-radius:9999px;background:#F2601F;border:3px solid #fff;box-shadow:0 2px 6px rgba(15,23,42,.35);display:grid;place-items:center">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 21 14 3"/><path d="M20.5 21 10 3"/><path d="M15.5 21 12 15l-3.5 6"/><path d="M2 21h20"/></svg>
  </div>`,
});

// Menjaga seluruh perumahan tetap terlihat ketika ukuran kotak peta berubah
function PasKanTampilan() {
  const map = useMap();
  useEffect(() => {
    const paskan = () => {
      map.invalidateSize({ animate: false });
      map.fitBounds(BATAS_TAMPIL, { padding: [14, 14], animate: false });
    };
    const pengamat = new ResizeObserver(paskan);
    pengamat.observe(map.getContainer());
    return () => pengamat.disconnect();
  }, [map]);
  return null;
}

export default function PetaOSM({ aktif, onPilih, tinggi = "h-[340px] sm:h-[420px]" }: Props) {
  const { AREA, GENANGAN, POSKO } = useDataPublik();

  return (
    // isolate + z-0: panel Leaflet tidak menutupi header dan menu bawah
    <div className={`relative isolate z-0 w-full ${tinggi}`}>
      <MapContainer
        bounds={BATAS_TAMPIL}
        boundsOptions={{ padding: [14, 14] }}
        maxBounds={BATAS_TAMPIL.pad(0.6)}
        maxBoundsViscosity={0.9}
        minZoom={14.5}
        scrollWheelZoom={false}
        zoomSnap={0.25}
        className="h-full w-full"
        aria-label="Peta perumahan BTN Kodam III Katimbang"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />

        <PasKanTampilan />
        <Polygon positions={[LUAR, GARIS_KODAM]} pathOptions={{ stroke: false, fillColor: "#F4F7FB", fillOpacity: 0.62 }} interactive={false} />
        <Polygon positions={GARIS_KODAM} pathOptions={{ color: "#0A2440", weight: 2.5, fillOpacity: 0 }} interactive={false} />

        <Polyline positions={SUNGAI_KODAM} pathOptions={{ color: "#0EA5E9", weight: 9, opacity: 0.75, lineCap: "round" }}>
          <Tooltip sticky>Sungai</Tooltip>
        </Polyline>

        {aktif.zona && (
          <>
            <Polyline positions={KOTIPA_RAYA} pathOptions={{ color: "#94A3B8", weight: 5 }}>
              <Tooltip sticky>Jl. Kotipa Raya</Tooltip>
            </Polyline>
            {LORONG_KOTIPA.map((l) => {
              const area = AREA.find((a) => a.nama === l.nama);
              const genangan = GENANGAN.find((g) => g.area === l.nama);
              const nomor = l.nama.replace("Jl. Kotipa ", "");
              return (
                <Fragment key={l.nama}>
                  {/* Garis putih di bawah supaya warna zona terbaca di atas peta dasar */}
                  <Polyline positions={l.jalur} pathOptions={{ color: "#ffffff", weight: 11 }} interactive={false} />
                  <Polyline
                    positions={l.jalur}
                    pathOptions={{ color: area ? HEX_ZONA[area.zona] : "#94A3B8", weight: 7 }}
                    eventHandlers={{
                      click: () =>
                        onPilih(
                          l.nama,
                          `${area ? `Zona ${area.zona}, ${LABEL_ZONA[area.zona].toLowerCase()}. ${MULAI_ZONA[area.zona]}.` : "Urutan genangan jalan ini belum tercatat."}${
                            genangan ? ` Sedang tergenang, air ${genangan.ketinggian.toLowerCase()}.` : ""
                          }`,
                          genangan ? "Tergenang" : undefined,
                          "#B91C1C"
                        ),
                    }}
                  >
                    <Tooltip permanent={area?.zona === 1} sticky={area?.zona !== 1} direction={nomor === "XVI" ? "right" : area?.zona === 1 ? "left" : "auto"} offset={area?.zona === 1 ? nomor === "XVI" ? [10, 24] : [-8, 0] : [0, 0]} className="label-lorong">
                      {area?.zona === 1 ? nomor : l.nama}
                    </Tooltip>
                  </Polyline>
                </Fragment>
              );
            })}
          </>
        )}

        {aktif.genangan &&
          GENANGAN.map((g, i) =>
            g.posisi ? (
              <CircleMarker
                key={`genangan-${i}`}
                center={g.posisi}
                radius={9}
                pathOptions={{ color: "#ffffff", weight: 2.5, fillColor: "#DC2626", fillOpacity: 1 }}
                eventHandlers={{
                  click: () => onPilih(`Titik genangan ${g.area ?? ""}`.trim(), `Air ${g.ketinggian.toLowerCase()}${g.jam ? `, dilaporkan pukul ${g.jam}` : ""}. Laporan sudah diverifikasi.`),
                }}
              >
                <Tooltip direction="top" offset={[0, -6]}>{g.area ?? g.rw} · {g.ketinggian}</Tooltip>
              </CircleMarker>
            ) : null
          )}

        {aktif.posko &&
          POSKO.map((k) => {
            const posisi: Koordinat | undefined = k.lat != null && k.lng != null ? [k.lat, k.lng] : POSISI_POSKO[k.id];
            if (!posisi) return null;
            return (
              <Marker
                key={k.id}
                position={posisi}
                icon={ikonPosko}
                eventHandlers={{ click: () => onPilih(k.nama, `Posko pengungsian ${k.rw}. Terisi ${k.terisi} dari ${k.kapasitas} orang.`) }}
              >
                <Tooltip direction="top" offset={[0, -16]}>{k.nama}</Tooltip>
              </Marker>
            );
          })}
      </MapContainer>
    </div>
  );
}
