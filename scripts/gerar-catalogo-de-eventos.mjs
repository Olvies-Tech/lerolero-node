// Gera packages/types/test/catalogo-de-eventos.gerado.ts a partir do catálogo de eventos do backend
// (CatalogoDeWebhooks.cs do repositório LeroLero), que o teste de contrato do backend prende ao corpo publicado.
// Roda à mão, não no CI, porque a fonte está em outro repositório:
//   node scripts/gerar-catalogo-de-eventos.mjs [pasta do LeroLero]
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const [pastaDoBackend = '../LeroLero'] = process.argv.slice(2)
const ORIGEM = join(pastaDoBackend, 'src/LeroLero.Domain/Contracts/Webhooks/CatalogoDeWebhooks.cs')
const DESTINO = new URL('../packages/types/test/catalogo-de-eventos.gerado.ts', import.meta.url)

const fonte = await readFile(ORIGEM, 'utf8')
const exemplos = [...fonte.matchAll(/"""(\{"evento".*?\})"""/g)].map(([, json]) => JSON.parse(json))
if (exemplos.length === 0) {
  console.error(`Nenhum exemplo encontrado em ${ORIGEM}.`)
  process.exit(1)
}

const corpo = exemplos.map((exemplo) => `  ${JSON.stringify(exemplo.evento)}: ${JSON.stringify(exemplo)},`).join('\n')
const texto = `// Gerado por scripts/gerar-catalogo-de-eventos.mjs a partir do CatalogoDeWebhooks.cs do backend. Não edite à mão.
export const CATALOGO_DE_EVENTOS = {
${corpo}
} as const
`
await writeFile(DESTINO, texto)
console.log(`catalogo-de-eventos.gerado.ts: ${exemplos.length} eventos.`)
