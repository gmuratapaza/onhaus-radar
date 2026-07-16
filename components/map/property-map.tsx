"use client";

import "leaflet/dist/leaflet.css";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import L from "leaflet";
import Link from "next/link";
import type { MapPoint } from "@/lib/queries/map";
import { formatCurrencyBRL } from "@/lib/format";

const KIND_COLORS: Record<MapPoint["kind"], string> = {
  onhaus: "#2a78d6",
  opportunity: "#008300",
  duplicate: "#eda100",
  external: "#8a8477",
};

function makeIcon(color: string) {
  return L.divIcon({
    className: "",
    html: `<span style="display:block;width:14px;height:14px;border-radius:9999px;background:${color};border:2px solid white;box-shadow:0 1px 3px rgba(0,0,0,0.4)"></span>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });
}

const ICONS = Object.fromEntries(
  Object.entries(KIND_COLORS).map(([kind, color]) => [kind, makeIcon(color)]),
) as Record<MapPoint["kind"], L.DivIcon>;

// São Paulo como centro padrão até termos a cidade real do site da On'Haus.
const DEFAULT_CENTER: [number, number] = [-23.5617, -46.6558];

export function PropertyMap({ points }: { points: MapPoint[] }) {
  const center: [number, number] = points.length > 0 ? [points[0].latitude, points[0].longitude] : DEFAULT_CENTER;

  return (
    <MapContainer center={center} zoom={points.length > 0 ? 12 : 11} scrollWheelZoom className="h-full w-full rounded-lg">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {points.map((point) => (
        <Marker key={`${point.kind}-${point.id}`} position={[point.latitude, point.longitude]} icon={ICONS[point.kind]}>
          <Popup>
            <div className="flex flex-col gap-1 text-sm">
              <Link href={point.href} className="font-medium hover:underline">
                {point.title}
              </Link>
              <span className="text-xs text-muted-foreground">{point.neighborhood ?? "Bairro não informado"}</span>
              {point.price != null && <span>{formatCurrencyBRL(point.price)}</span>}
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
