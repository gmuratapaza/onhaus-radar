export type ComparableAttributes = {
  propertyType: string;
  purpose: string;
  price?: number | null;
  totalArea?: number | null;
  bedrooms?: number | null;
  suites?: number | null;
  bathrooms?: number | null;
  parkingSpaces?: number | null;
};

function closenessRatio(a?: number | null, b?: number | null, tolerance = 0.15): number | null {
  if (a == null || b == null) return null;
  if (a === 0 && b === 0) return 1;
  const diff = Math.abs(a - b) / Math.max(a, b, 1);
  if (diff <= tolerance) return 1;
  if (diff >= 1) return 0;
  return Math.max(0, 1 - (diff - tolerance) / (1 - tolerance));
}

function exactOrClose(a?: number | null, b?: number | null): number | null {
  if (a == null || b == null) return null;
  const diff = Math.abs(a - b);
  if (diff === 0) return 1;
  if (diff === 1) return 0.6;
  return 0;
}

export type AttributeMatchResult = { score: number; hardMismatch: boolean };

/** Mismatch de tipo/finalidade age como gate duro (força "diferentes" no
 * motor de matching, independente das outras similaridades). */
export function attributeSimilarity(a: ComparableAttributes, b: ComparableAttributes): AttributeMatchResult {
  if (a.purpose !== b.purpose) return { score: 0, hardMismatch: true };
  if (a.propertyType && b.propertyType && a.propertyType.toLowerCase() !== b.propertyType.toLowerCase()) {
    return { score: 0, hardMismatch: true };
  }

  const parts = [
    { weight: 0.35, value: closenessRatio(a.price, b.price, 0.08) },
    { weight: 0.25, value: closenessRatio(a.totalArea, b.totalArea, 0.1) },
    { weight: 0.15, value: exactOrClose(a.bedrooms, b.bedrooms) },
    { weight: 0.1, value: exactOrClose(a.suites, b.suites) },
    { weight: 0.05, value: exactOrClose(a.bathrooms, b.bathrooms) },
    { weight: 0.1, value: exactOrClose(a.parkingSpaces, b.parkingSpaces) },
  ].filter((p): p is { weight: number; value: number } => p.value != null);

  if (parts.length === 0) return { score: 0.5, hardMismatch: false };

  const totalWeight = parts.reduce((sum, p) => sum + p.weight, 0);
  const score = parts.reduce((sum, p) => sum + p.weight * p.value, 0) / totalWeight;
  return { score, hardMismatch: false };
}
