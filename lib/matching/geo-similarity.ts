function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function haversineDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

/** 1.0 até 50m, decaindo linearmente até 0 em 1km. Sem PostGIS em v1 — ver
 * lib/matching/candidates.ts para o pré-filtro por bounding box. */
export function geoSimilarity(
  a: { latitude?: number | null; longitude?: number | null },
  b: { latitude?: number | null; longitude?: number | null },
): number | null {
  if (a.latitude == null || a.longitude == null || b.latitude == null || b.longitude == null) return null;
  const distance = haversineDistanceMeters(a.latitude, a.longitude, b.latitude, b.longitude);
  if (distance <= 50) return 1;
  if (distance >= 1000) return 0;
  return 1 - (distance - 50) / 950;
}
