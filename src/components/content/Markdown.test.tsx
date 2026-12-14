import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { Markdown } from './Markdown'

const SOURCE = `
## Teoría

Un párrafo con \`código\`.

:::nota{title="Aviso importante"}
Esto es una nota.
:::

::::ejercicio{#ej-1 title="Calcular"}
¿Cuánto es 2 + 2?

:::solucion
La respuesta es **4**.
:::
::::
`

describe('Markdown', () => {
  it('renderiza títulos, notas y ejercicios', () => {
    render(<Markdown source={SOURCE} />)

    expect(screen.getByRole('heading', { level: 2, name: 'Teoría' })).toBeInTheDocument()
    expect(screen.getByText('Aviso importante')).toBeInTheDocument()
    expect(screen.getByText('Calcular').closest('section')).toHaveAttribute('id', 'ej-1')
    expect(screen.getByText('¿Cuánto es 2 + 2?')).toBeInTheDocument()
  })

  it('mantiene la solución difuminada hasta pulsar el botón', () => {
    render(<Markdown source={SOURCE} />)

    const toggle = screen.getByRole('button', { name: /mostrar solución/i })
    const solution = screen.getByText(/La respuesta es/)

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(solution.closest('[inert]')).not.toBeNull()

    fireEvent.click(toggle)

    expect(screen.getByRole('button', { name: /ocultar/i })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    expect(solution.closest('[inert]')).toBeNull()
  })

  it('distingue enlaces internos, recursos descargables e imágenes', () => {
    render(
      <MemoryRouter>
        <Markdown
          source={[
            '[Tema](/dam/2/acceso-a-datos/ficheros)',
            '',
            '[Enunciado](/descargas/practica.pdf?version=2)',
            '',
            '![Modelo](/imagenes/modelo.png)',
          ].join('\n')}
        />
      </MemoryRouter>,
    )

    expect(screen.getByRole('link', { name: 'Tema' })).toHaveAttribute(
      'href',
      '/dam/2/acceso-a-datos/ficheros',
    )
    expect(screen.getByRole('link', { name: 'Enunciado' })).toHaveAttribute(
      'href',
      '/descargas/practica.pdf?version=2',
    )
    expect(screen.getByRole('img', { name: 'Modelo' })).toHaveAttribute(
      'src',
      '/imagenes/modelo.png',
    )
  })
})
