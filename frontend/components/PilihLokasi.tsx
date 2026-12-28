"use client";

// Peta kecil untuk menandai lokasi di formulir (klik peta atau geser pin).
// Dimuat hanya di browser lewat next/dynamic dengan ssr: false.

import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import L from "leaflet";
import { Circle, MapContainer, Marker, Polygon, Polyline, TileLayer, Tooltip, useMap, useMapEvents } from "react-leaflet";
import { BUKA_MATA, CAKUPAN, GARIS_KODAM, KOTIPA_RAYA, LORONG_KOTIPA, tengahLorong } from "@/lib/kodam";
import type { Koordinat } from "@/lib/peta";

const ikonPin = L.divIcon({
  className: "",
  iconSize: [30, 42],
  iconAnchor: [15, 40],
  html: `<svg width="30" height="42" viewBox="0 0 30 42"><path d="M15 1C7.3 1 1 7.2 1 14.9 1 25.4 15 41 15 41s14-15.6 14-26.1C29 7.2 22.7 1 15 1Z" fill="#F2601F" stroke="#fff" stroke-width="2"/><circle cx="15" cy="15" r="5.5" fill="#fff"/></svg>`,
});

function KlikPeta({ onPilih }: { onPilih: (p: Koordinat) => void }) {
  useMapEvents({
    click: (e) => onPilih([e.latlng.lat, e.latlng.lng]),
  });
  return null;
}

// Memindahkan tampilan ke titik yang ditandai, atau ke jalan yang dipilih bila belum ada titik
function IkutiPosisi({ posisi, jalan }: { posisi: Koordinat | null; jalan?: string }) {
  const map = useMap();
  useEffect(() => {
    const tujuan = posisi ?? tengahLorong(jalan);
    if (tujuan) map.flyTo(tujuan, Math.max(map.getZoom(), 17), { duration: 0.6 });
  }, [posisi, jalan, map]);
  return null;
}

export default function PilihLokasi({
  posisi,
  onPilih,
  jalan,
}: {
  posisi: Koordinat | null;
  onPilih: (p: Koordinat) => void;
  jalan?: string; // nama jalan yang dipilih, disorot di peta
}) {
  return (
    <div className="relative isolate z-0 h-[260px] w-full sm:h-[300px]">
      <MapContainer
        {...(posisi ? { center: posisi, zoom: 17 } : { bounds: L.latLngBounds(CAKUPAN) })}
        scrollWheelZoom={false}
        className="h-full w-full"
        aria-label="Peta untuk menandai lokasi"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />
        <Polygon positions={CAKUPAN} pathOptions={{ color: "#0A2440", weight: 2, fillOpacity: 0 }} interactive={false} />
        <Polygon positions={GARIS_KODAM} pathOptions={{ color: "#64748B", weight: 1, dashArray: "4 5", fillOpacity: 0.04 }} interactive={false} />
        <Circle
          center={BUKA_MATA.pusat}
          radius={BUKA_MATA.radius}
          pathOptions={{ color: jalan === BUKA_MATA.nama ? "#1D4ED8" : "#94A3B8", weight: 2, dashArray: "8 6", fillOpacity: 0.08 }}
          interactive={false}
        >
          <Tooltip permanent direction="center" className="label-lorong">
            Buka Mata
          </Tooltip>
        </Circle>
        <Polyline positions={KOTIPA_RAYA} pathOptions={{ color: "#94A3B8", weight: 5 }} interactive={false} />
        {LORONG_KOTIPA.map((l) => (
          <Polyline
            key={l.nama}
            positions={l.jalur}
            pathOptions={{ color: l.nama === jalan ? "#1D4ED8" : "#94A3B8", weight: l.nama === jalan ? 7 : 4 }}
            interactive={false}
          >
            {l.nama === jalan && (
              <Tooltip permanent direction="right">
                {l.nama.replace("Jl. ", "")}
              </Tooltip>
            )}
          </Polyline>
        ))}
        <KlikPeta onPilih={onPilih} />
        <IkutiPosisi posisi={posisi} jalan={jalan} />
        {posisi && (
          <Marker
            position={posisi}
            icon={ikonPin}
            draggable
            eventHandlers={{
              dragend: (e) => {
                const ll = (e.target as L.Marker).getLatLng();
                onPilih([ll.lat, ll.lng]);
              },
            }}
          />
        )}
      </MapContainer>
    </div>
  );
}
