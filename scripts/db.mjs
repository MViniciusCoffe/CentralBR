// Roda comandos de migration da CLI do Supabase contra o banco remoto.
// A connection string vem de SUPABASE_DB_URL no .env.local (nunca versionado).
//
//   npm run db:status   -> lista migrations locais x aplicadas no banco
//   npm run db:push     -> aplica as migrations pendentes
//   npm run db:new nome -> cria um novo arquivo de migration vazio
//   npm run db:repair -- <versão> -> marca uma migration como já aplicada
//                       (para SQL que já foi rodado à mão no SQL Editor)

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

const [comando, ...resto] = process.argv.slice(2);

const COMANDOS = {
  status: ["migration", "list"],
  push: ["db", "push"],
  "dry-run": ["db", "push", "--dry-run"],
  new: ["migration", "new"],
  repair: ["migration", "repair", "--status", "applied"],
};

if (!COMANDOS[comando]) {
  console.error(
    `Uso: node scripts/db.mjs <${Object.keys(COMANDOS).join("|")}>`,
  );
  process.exit(1);
}

const args = [...COMANDOS[comando], ...resto];

// Criar migration é local; os demais comandos precisam do banco.
if (comando !== "new") {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const url = process.env.SUPABASE_DB_URL;
  if (!url) {
    console.error(
      "Defina SUPABASE_DB_URL no .env.local (Supabase → Connect → Session pooler).",
    );
    process.exit(1);
  }
  args.push(`--remote=${url}`);
}

// Chama a CLI pelo node, sem shell: a senha na URL pode ter caracteres
// que o cmd/bash interpretariam.
const cli = "node_modules/supabase/dist/supabase.js";
const resultado = spawnSync(process.execPath, [cli, ...args], {
  stdio: "inherit",
});
process.exit(resultado.status ?? 1);
