import type { Root } from 'mdast'
import remarkDirective from 'remark-directive'
import remarkParse from 'remark-parse'
import { unified } from 'unified'
import { describe, expect, it } from 'vitest'
import { remarkDirectiveBlocks } from './directives'

function transform(markdown: string): Root {
  const processor = unified().use(remarkParse).use(remarkDirective).use(remarkDirectiveBlocks)

  return processor.runSync(processor.parse(markdown)) as Root
}

interface DirectiveData {
  hName?: string
  hProperties?: Record<string, string>
}

describe('remarkDirectiveBlocks', () => {
  it('convierte una directiva en un div con atributos data-*', () => {
    const tree = transform(`
::::ejercicio{#ej-1 title="Practica"}
Enunciado

:::solucion
Respuesta
:::
::::
`)
    const node = tree.children[0] as unknown as { data?: DirectiveData }
    expect(node.data?.hName).toBe('div')
    expect(node.data?.hProperties).toEqual({
      'data-directive': 'ejercicio',
      'data-id': 'ej-1',
      'data-title': 'Practica',
    })
  })

  it('deja intactas las directivas desconocidas', () => {
    const tree = transform(':::desconocida\nTexto\n:::')
    const node = tree.children[0] as unknown as { data?: DirectiveData }
    expect(node.data?.hName).toBeUndefined()
  })
})
