"use client";

// Peta kecil untuk menandai lokasi di formulir (klik peta atau geser pin).
// Dimuat hanya di browser lewat next/dynamic dengan ssr: false.

import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import L from "leaflet";
import { MapContainer, Marker, Polygon, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { GARIS_KODAM } from "@/lib/kodam";
import { BATAS_KATIMBANG, type Koordinat } from "@/lib/peta";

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

// Memindahkan tampilan peta ketika lokasi berubah (misalnya dari GPS)
function IkutiPosisi({ posisi }: { posisi: Koordinat | null }) {
  const map = useMap();
  useEffect(() => {
    if (posisi) map.flyTo(posisi, Math.max(map.getZoom(), 17), { duration: 0.6 });
  }, [posisi, map]);
  return null;
}

export default function PilihLokasi({
  posisi,
  onPilih,
}: {
  posisi: Koordinat | null;
  onPilih: (p: Koordinat) => void;
}) {
  return (
    <div className="relative isolate z-0 h-[260px] w-full sm:h-[300px]">
      <MapContainer
        {...(posisi ? { center: posisi, zoom: 17 } : { bounds: L.latLngBounds(GARIS_KODAM) })}
        scrollWheelZoom={false}
        className="h-full w-full"
        aria-label="Peta untuk menandai lokasi"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />
        <Polygon
          positions={BATAS_KATIMBANG}
          pathOptions={{ color: "#0A2440", weight: 2, dashArray: "6 6", fillOpacity: 0.03 }}
          interactive={false}
        />
        <KlikPeta onPilih={onPilih} />
        <IkutiPosisi posisi={posisi} />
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
