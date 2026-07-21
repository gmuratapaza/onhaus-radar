/**
 * Roda o pipeline completo (coletor real da On'Haus + conectores externos
 * simulados) fora do servidor Next.js — mesma função usada pelo cron e pelo
 * botão "Atualizar radar" (lib/pipeline/run-pipeline.ts).
 *
 * Uso: npm run scrape:onhaus
 */
import "./load-env";

import { runFullPipeline } from "@/lib/pipeline/run-pipeline";

async function main() {
  console.log("Rodando pipeline completo (onhausimob.com.br + fontes externas simuladas)...");
  const summaries = await runFullPipeline();
  for (const s of summaries) {
    console.log(`\n${s.source}: encontrados=${s.found} criados=${s.created} atualizados=${s.updated}`);
    if (s.errors.length > 0) {
      console.log(`  Erros (${s.errors.length}):`);
      for (const err of s.errors.slice(0, 10)) console.log(`   - ${err}`);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
