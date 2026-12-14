import { readFile } from 'node:fs/promises'
import matter from 'gray-matter'
import type { Plugin } from 'vite'

const QUERY_META = 'meta'
const QUERY_BODY = 'body'

function splitQuery(id: string): { file: string; query: string | null } {
  const index = id.indexOf('?')
  if (index === -1) return { file: id, query: null }
  return { file: id.slice(0, index), query: id.slice(index + 1) }
}

/**
 * Permite importar contenido Markdown en dos piezas:
 *
 *   import meta from './tema.md?meta'   -> export default frontmatter
 *   import body from './tema.md?body'   -> export default cuerpo sin frontmatter
 *
 * Así el índice de navegación es ligero (solo metadatos) y el cuerpo de cada
 * tema se carga de forma perezosa al abrirlo.
 */
export function contentPlugin(): Plugin {
  return {
    name: 'aula-abierta:content',
    enforce: 'pre',
    async load(id) {
      const { file, query } = splitQuery(id)
      if (!file.endsWith('.md')) return null
      if (query !== QUERY_META && query !== QUERY_BODY) return null

      this.addWatchFile(file)

      let raw: string
      try {
        raw = await readFile(file, 'utf8')
      } catch (error) {
        this.error(`No se pudo leer el archivo de contenido "${file}": ${String(error)}`)
        return null
      }

      let parsed: matter.GrayMatterFile<string>
      try {
        parsed = matter(raw)
      } catch (error) {
        this.error(`Frontmatter inválido en "${file}": ${String(error)}`)
        return null
      }

      if (query === QUERY_META) {
        return `export default ${JSON.stringify(parsed.data)}`
      }
      return `export default ${JSON.stringify(parsed.content)}`
    },
  }
}
