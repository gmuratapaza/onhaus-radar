const COMBINING_DIACRITICS = new RegExp("[" + String.fromCharCode(0x0300) + "-" + String.fromCharCode(0x036f) + "]", "g");

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(COMBINING_DIACRITICS, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function bigrams(text: string): string[] {
  const padded = ` ${text} `;
  const grams: string[] = [];
  for (let i = 0; i < padded.length - 1; i++) grams.push(padded.slice(i, i + 2));
  return grams;
}

/** Coeficiente de Dice sobre bigramas de caracteres — sem dependências,
 * funciona bem para títulos curtos de imóveis (tolera pequenas variações de
 * redação entre anunciantes diferentes do mesmo imóvel). */
export function textSimilarity(a: string, b: string): number {
  const na = normalize(a);
  const nb = normalize(b);
  if (!na || !nb) return 0;
  if (na === nb) return 1;

  const gramsA = bigrams(na);
  const gramsB = bigrams(nb);
  const counts = new Map<string, number>();
  for (const g of gramsA) counts.set(g, (counts.get(g) ?? 0) + 1);

  let overlap = 0;
  for (const g of gramsB) {
    const c = counts.get(g) ?? 0;
    if (c > 0) {
      overlap += 1;
      counts.set(g, c - 1);
    }
  }

  return (2 * overlap) / (gramsA.length + gramsB.length);
}

export function combinedTextSimilarity(
  a: { title: string; description?: string | null },
  b: { title: string; description?: string | null },
): number {
  const titleScore = textSimilarity(a.title, b.title);
  if (!a.description || !b.description) return titleScore;
  const descScore = textSimilarity(a.description, b.description);
  return titleScore * 0.7 + descScore * 0.3;
}
