import { readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'

const root = process.cwd()
const dist = join(root, 'dist')
const rawBase = process.env.BASE_PATH?.trim() ?? ''
const base = rawBase ? (rawBase.endsWith('/') ? rawBase : `${rawBase}/`) : '/'
const problems = []

function check(condition, message) {
  if (!condition) problems.push(message)
}

let html = ''
try {
  html = await readFile(join(dist, 'index.html'), 'utf8')
} catch {
  problems.push('No existe dist/index.html. Ejecuta primero la compilación.')
}

if (html) {
  check(!html.includes('/src/main.tsx'), 'dist/index.html todavía referencia /src/main.tsx')
  check(html.includes('type="module"'), 'dist/index.html no incluye el script de módulo compilado')
  check(
    html.includes(`${base}assets/`),
    `dist/index.html no referencia los assets con la ruta base "${base}"`,
  )
}

let fallback = ''
try {
  fallback = await readFile(join(dist, '404.html'), 'utf8')
} catch {
  problems.push('Falta dist/404.html para el fallback de rutas profundas')
}
if (html && fallback) check(fallback === html, 'dist/404.html no coincide con dist/index.html')

const assets = await readdir(join(dist, 'assets')).catch(() => [])
check(assets.length > 0, 'dist/assets está vacío')

const contentEntries = await readdir(join(root, 'content', 'asignaturas'), {
  recursive: true,
}).catch(() => [])
const topics = contentEntries
  .map((entry) => String(entry).replaceAll('\\', '/'))
  .filter((entry) => entry.includes('/temas/') && entry.endsWith('.md'))

for (const topic of topics) {
  const name = topic.split('/').pop()?.replace(/\.md$/, '') ?? ''
  check(
    assets.some((asset) => asset.startsWith(name)),
    `No se ha generado el chunk del tema "${name}"`,
  )
}

if (problems.length > 0) {
  console.error('\n✗ El artefacto de compilación no es válido:\n')
  for (const problem of problems) console.error(`  - ${problem}`)
  process.exit(1)
}

console.log(
  `✓ Artefacto verificado: ${topics.length} temas, rutas con base "${base}", 404.html presente.`,
)
