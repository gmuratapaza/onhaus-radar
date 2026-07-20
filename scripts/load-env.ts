import { config } from "dotenv";

// Módulo separado só para side-effect: em ESM, imports estáticos são
// içados (hoisted) acima de qualquer código do módulo — chamar
// `config()` no topo do próprio seed.ts roda DEPOIS que os imports de
// lib/db/client já avaliaram process.env.DATABASE_URL. Importar este
// arquivo primeiro garante a ordem certa (módulos executam na ordem em
// que são alcançados no grafo de import).
config({ path: ".env.local" });
