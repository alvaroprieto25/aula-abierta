import type { Root } from 'mdast'
import { visit } from 'unist-util-visit'

export const DIRECTIVE_NAMES = ['ejercicio', 'solucion', 'nota', 'aviso', 'peligro'] as const

export type DirectiveName = (typeof DIRECTIVE_NAMES)[number]

const KNOWN = new Set<string>(DIRECTIVE_NAMES)

interface DirectiveNode {
  type: string
  name?: string
  attributes?: Record<string, string | null | undefined>
  data?: Record<string, unknown>
}

/**
 * Convierte las directivas de Markdown (`:::ejercicio`, `:::solucion`, ...) en
 * nodos HTML con atributos `data-*`. El renderizador de React se encarga de
 * mapearlos a componentes propios.
 */
export function remarkDirectiveBlocks() {
  return (tree: Root) => {
    visit(tree, (node) => {
      const directive = node as unknown as DirectiveNode
      if (directive.type !== 'containerDirective') return
      if (!directive.name || !KNOWN.has(directive.name)) return

      const attributes = directive.attributes ?? {}
      const properties: Record<string, string> = {
        'data-directive': directive.name,
      }

      if (typeof attributes.id === 'string' && attributes.id.length > 0) {
        properties['data-id'] = attributes.id
      }
      if (typeof attributes.title === 'string' && attributes.title.length > 0) {
        properties['data-title'] = attributes.title
      }

      directive.data = {
        ...(directive.data ?? {}),
        hName: 'div',
        hProperties: properties,
      }
    })
  }
}
