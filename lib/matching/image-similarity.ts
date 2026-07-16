export interface ImageSimilarityProvider {
  hashImage(url: string): Promise<string>;
  compare(hashA: string, hashB: string): number;
}

/**
 * v1: sem hashing perceptual real. Gera um score determinístico a partir das
 * URLs (mesmo par sempre produz o mesmo valor) só para exercitar o pipeline —
 * NÃO é um sinal visual real e nunca decide um match sozinho (ver engine.ts).
 * Troque por um provider real (perceptual hash / embeddings visuais)
 * implementando esta mesma interface quando disponível.
 */
export const simulatedImageSimilarityProvider: ImageSimilarityProvider = {
  async hashImage(url: string) {
    return url;
  },
  compare(hashA, hashB) {
    if (!hashA || !hashB) return 0;
    if (hashA === hashB) return 1;
    let seed = 0;
    const combined = [hashA, hashB].sort().join("|");
    for (let i = 0; i < combined.length; i++) seed = (seed * 31 + combined.charCodeAt(i)) >>> 0;
    return 0.3 + ((seed % 1000) / 1000) * 0.4;
  },
};

export async function imageSimilarity(
  provider: ImageSimilarityProvider,
  imagesA: string[],
  imagesB: string[],
): Promise<number | null> {
  const mainA = imagesA[0];
  const mainB = imagesB[0];
  if (!mainA || !mainB) return null;
  const [hashA, hashB] = await Promise.all([provider.hashImage(mainA), provider.hashImage(mainB)]);
  return provider.compare(hashA, hashB);
}
