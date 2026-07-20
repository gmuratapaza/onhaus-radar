import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Sem isso, o Turbopack tenta inferir a raiz do workspace subindo
  // diretórios e pode acertar num lockfile solto fora deste projeto,
  // confundindo detecção de app/ vs pages/ de outro projeto qualquer.
  turbopack: {
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
