import { render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { routes } from './router'

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
}

describe('rutas de la aplicación', () => {
  it('muestra la portada con el ciclo DAM', async () => {
    renderAt('/')

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /apuntes y ejercicios de informática/i,
      }),
    ).toBeInTheDocument()
    expect(screen.getAllByText('DAM').length).toBeGreaterThan(0)
  })

  it('no duplica el título en la portada', async () => {
    renderAt('/')

    await screen.findByRole('heading', {
      level: 1,
      name: /apuntes y ejercicios de informática/i,
    })
    expect(document.title).toBe('Aula Abierta')
  })

  it('muestra el temario del módulo Acceso a Datos', async () => {
    renderAt('/dam/2/acceso-a-datos')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Acceso a Datos' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Temario' })).toBeInTheDocument()
    expect(document.title).toBe('Acceso a Datos · Aula Abierta')
    const main = within(screen.getByRole('main'))
    expect(main.getByRole('link', { name: /Sistemas de almacenamiento/i })).toBeInTheDocument()
  })

  it('muestra una página de error para un ciclo inexistente', async () => {
    renderAt('/no-existe')

    expect(await screen.findByRole('heading', { name: /no encontrado/i })).toBeInTheDocument()
  })

  it('carga el cuerpo de un tema y sus ejercicios', async () => {
    renderAt('/dam/2/acceso-a-datos/sistemas-de-almacenamiento')

    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: 'Sistemas de almacenamiento' },
        { timeout: 5_000 },
      ),
    ).toBeInTheDocument()
    expect(await screen.findByText('Dimensionar un NAS')).toBeInTheDocument()

    const exercise = screen.getByText('Dimensionar un NAS').closest('section')
    expect(exercise).not.toBeNull()
    expect(
      within(exercise as HTMLElement).getByRole('button', { name: /mostrar solución/i }),
    ).toBeInTheDocument()
  }, 20_000)
})
