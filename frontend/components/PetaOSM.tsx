"use client";

// Peta OpenStreetMap (Leaflet) yang berfokus pada BTN Kodam III dan Perumahan Buka Mata.
// Dimuat hanya di browser lewat next/dynamic dengan ssr: false (lihat PetaRingkas.tsx).

import "leaflet/dist/leaflet.css";
import { Fragment, useEffect } from "react";
import L from "leaflet";
import { Circle, MapContainer, Marker, Polygon, Polyline, TileLayer, Tooltip, useMap } from "react-leaflet";
import { BUKA_MATA, CAKUPAN, GARIS_KODAM, KOTIPA_RAYA, LORONG_KOTIPA, SUNGAI_KODAM } from "@/lib/kodam";
import { POSISI_POSKO, type Koordinat } from "@/lib/peta";
import { HEX_ZONA, LABEL_ZONA, MULAI_ZONA } from "@/lib/zona";
import type { Genangan } from "@/lib/data";
import type { AreaGenang } from "@/lib/zona";
import { useDataPublik } from "./DataPublik";

type LapisanPeta = {
  zona: boolean;
  genangan: boolean;
  posko: boolean;
};

type Props = {
  aktif: LapisanPeta;
  onPilih: (judul: string, keterangan: string, status?: string, warna?: string, genangan?: Genangan) => void;
  tinggi?: string; // kelas Tailwind untuk tinggi peta
};

// Area di luar wilayah layanan dibuat pudar
const LUAR: Koordinat[] = [
  [-5.3, 119.3],
  [-5.3, 119.7],
  [-5.0, 119.7],
  [-5.0, 119.3],
];
const BATAS_TAMPIL = L.latLngBounds(CAKUPAN);

// Bentuk tenda dan tetes air dari Phosphor Icons (MIT), sama dengan components/ikon.tsx
const TENDA =
  "M255.31,188.75l-64-144A8,8,0,0,0,184,40H72a8,8,0,0,0-7.31,4.75h0l0,.12v0L.69,188.75A8,8,0,0,0,8,200H248a8,8,0,0,0,7.31-11.25ZM64,184H20.31L64,85.7Zm16,0V85.7L123.69,184Z";
const TETES =
  "M174,47.75a254.19,254.19,0,0,0-41.45-38.3,8,8,0,0,0-9.18,0A254.19,254.19,0,0,0,82,47.75C54.51,79.32,40,112.6,40,144a88,88,0,0,0,176,0C216,112.6,201.49,79.32,174,47.75Zm9.85,105.59a57.6,57.6,0,0,1-46.56,46.55A8.75,8.75,0,0,1,136,200a8,8,0,0,1-1.32-15.89c16.57-2.79,30.63-16.85,33.44-33.45a8,8,0,0,1,15.78,2.68Z";

// Penanda berbentuk pin: ujung bawahnya menunjuk lokasi
function pin(warna: string, bentuk: string) {
  return L.divIcon({
    className: "",
    iconSize: [36, 44],
    iconAnchor: [18, 43],
    html: `<svg width="36" height="44" viewBox="0 0 36 44" style="display:block;filter:drop-shadow(0 2px 3px rgba(15,23,42,.35))"><path d="M18 43S34 28.5 34 17A16 16 0 0 0 2 17c0 11.5 16 26 16 26Z" fill="${warna}" stroke="#fff" stroke-width="2.5"/><g transform="translate(8 7) scale(.078)" fill="#fff"><path d="${bentuk}"/></g></svg>`,
  });
}

const ikonPosko = pin("#CB450C", TENDA);
const ikonGenangan = pin("#DC2626", TETES);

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

// Label lorong Zona 1 selalu tampil, digeser supaya tidak tertutup pin genangan
function posisiLabel(nomor: string, tetap: boolean): { direction: "left" | "right" | "auto"; offset: [number, number] } {
  if (!tetap) return { direction: "auto", offset: [0, 0] };
  return nomor === "XVI" ? { direction: "right", offset: [10, 24] } : { direction: "left", offset: [-14, 26] };
}

function keteranganArea(area?: AreaGenang, genangan?: Genangan) {
  const zona = area ? `Zona ${area.zona}, ${LABEL_ZONA[area.zona].toLowerCase()}. ${MULAI_ZONA[area.zona]}.` : "Urutan genangannya belum tercatat.";
  return genangan ? `${zona} Sedang tergenang, air ${genangan.ketinggian.toLowerCase()}.` : zona;
}

// Perumahan Buka Mata belum dirinci per lorong, jadi ditampilkan sebagai satu area
function LingkarBukaMata({ onPilih }: { onPilih: Props["onPilih"] }) {
  const { AREA, GENANGAN } = useDataPublik();
  const area = AREA.find((a) => a.nama === BUKA_MATA.nama);
  if (!area) return null;

  const genangan = GENANGAN.find((g) => g.area === BUKA_MATA.nama);
  const warna = HEX_ZONA[area.zona];
  return (
    <Circle
      center={BUKA_MATA.pusat}
      radius={BUKA_MATA.radius}
      pathOptions={{ color: warna, weight: 3, dashArray: "8 6", fillColor: warna, fillOpacity: 0.2 }}
      eventHandlers={{
        click: () =>
          onPilih(BUKA_MATA.nama, `${keteranganArea(area, genangan)} Batas di peta adalah perkiraan.`, genangan ? "Tergenang" : undefined, "#B91C1C"),
      }}
    >
      <Tooltip permanent direction="center" className="label-lorong">
        Buka Mata
      </Tooltip>
    </Circle>
  );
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
        aria-label="Peta BTN Kodam III dan Perumahan Buka Mata"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />

        <PasKanTampilan />
        <Polygon positions={[LUAR, CAKUPAN]} pathOptions={{ stroke: false, fillColor: "#F4F7FB", fillOpacity: 0.62 }} interactive={false} />
        <Polygon positions={CAKUPAN} pathOptions={{ color: "#0A2440", weight: 2.5, fillOpacity: 0 }} interactive={false} />
        <Polygon
          positions={GARIS_KODAM}
          pathOptions={{ color: "#64748B", weight: 1.5, dashArray: "4 5", fillColor: "#fff", fillOpacity: 0.35 }}
          interactive={false}
        />

        <Polyline positions={SUNGAI_KODAM} pathOptions={{ color: "#0EA5E9", weight: 9, opacity: 0.75, lineCap: "round" }}>
          <Tooltip sticky>Sungai</Tooltip>
        </Polyline>

        {aktif.zona && (
          <>
            <Polyline positions={KOTIPA_RAYA} pathOptions={{ color: "#94A3B8", weight: 5 }}>
              <Tooltip sticky>Jl. Kotipa Raya</Tooltip>
            </Polyline>
            <LingkarBukaMata onPilih={onPilih} />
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
                      click: () => onPilih(l.nama, keteranganArea(area, genangan), genangan ? "Tergenang" : undefined, "#B91C1C"),
                    }}
                  >
                    <Tooltip permanent={area?.zona === 1} sticky={area?.zona !== 1} {...posisiLabel(nomor, area?.zona === 1)} className="label-lorong">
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
              <Marker
                key={`genangan-${i}`}
                position={g.posisi}
                icon={ikonGenangan}
                title={`Genangan ${g.area ?? g.rw}`}
                eventHandlers={{
                  click: () =>
                    onPilih(
                      `Titik genangan ${g.area ?? ""}`.trim(),
                      `Air ${g.ketinggian.toLowerCase()}${g.jam ? `, dilaporkan pukul ${g.jam}` : ""}. Laporan sudah diverifikasi.`,
                      undefined,
                      undefined,
                      g,
                    ),
                }}
              >
                <Tooltip direction="top" offset={[0, -40]}>
                  {g.area ?? g.rw} · {g.ketinggian}
                </Tooltip>
              </Marker>
            ) : null,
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
                title={`Posko ${k.nama}`}
                eventHandlers={{ click: () => onPilih(k.nama, `Posko pengungsian ${k.rw}. Terisi ${k.terisi} dari ${k.kapasitas} orang.`) }}
              >
                <Tooltip direction="top" offset={[0, -40]}>
                  {k.nama}
                </Tooltip>
              </Marker>
            );
          })}
      </MapContainer>
    </div>
  );
}
