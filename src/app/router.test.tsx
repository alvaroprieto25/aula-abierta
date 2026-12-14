import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { PANEL_STORAGE_KEYS } from '@/features/layout/usePersistentBoolean'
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

  it('pliega el temario de escritorio y conserva la preferencia', async () => {
    const user = userEvent.setup()
    renderAt('/')

    await screen.findByRole('heading', {
      level: 1,
      name: /apuntes y ejercicios de informática/i,
    })

    const banner = screen.getByRole('banner', { name: 'Cabecera principal' })
    expect(within(banner).queryByRole('button', { name: /temario/i })).not.toBeInTheDocument()
    expect(within(banner).getByRole('link', { name: 'Aula Abierta' })).toBeInTheDocument()

    const hide = screen.getByRole('button', { name: 'Ocultar temario' })
    expect(hide).toHaveAttribute('aria-expanded', 'true')
    expect(hide.closest('header')).toBeNull()
    expect(document.getElementById('temario')).not.toHaveClass('lg:hidden')

    await user.click(hide)

    const show = screen.getByRole('button', { name: 'Mostrar temario' })
    expect(show).toHaveAttribute('aria-expanded', 'false')
    expect(document.getElementById('temario')).toHaveClass('lg:hidden')
    expect(localStorage.getItem(PANEL_STORAGE_KEYS.sidebar)).toBe('false')

    await user.click(show)

    expect(screen.getByRole('button', { name: 'Ocultar temario' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    expect(document.getElementById('temario')).not.toHaveClass('lg:hidden')
    expect(localStorage.getItem(PANEL_STORAGE_KEYS.sidebar)).toBe('true')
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

  it('pliega el índice de escritorio y ofrece un índice plegable en móvil y tablet', async () => {
    const user = userEvent.setup()
    renderAt('/dam/2/acceso-a-datos/sistemas-de-almacenamiento')

    const hide = await screen.findByRole('button', { name: 'Ocultar índice' }, { timeout: 5_000 })
    expect(hide).toHaveAttribute('aria-expanded', 'true')
    expect(hide.closest('header')).toBeNull()
    expect(
      within(screen.getByRole('banner', { name: 'Cabecera principal' })).queryByRole('button', {
        name: /índice/i,
      }),
    ).not.toBeInTheDocument()
    expect(document.getElementById('indice-tema')).not.toBeNull()

    const mobileToc = document.querySelector('details')
    expect(mobileToc).not.toBeNull()
    expect(within(mobileToc as HTMLElement).getByText('En esta página')).toBeInTheDocument()
    expect(
      within(mobileToc as HTMLElement).getByRole('navigation', { name: 'En esta página' }),
    ).toBeInTheDocument()

    await user.click(hide)

    const show = screen.getByRole('button', { name: 'Mostrar índice' })
    expect(show).toHaveAttribute('aria-expanded', 'false')
    expect(document.getElementById('indice-tema')).toBeNull()
    expect(localStorage.getItem(PANEL_STORAGE_KEYS.toc)).toBe('false')

    await user.click(show)

    expect(screen.getByRole('button', { name: 'Ocultar índice' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    expect(document.getElementById('indice-tema')).not.toBeNull()
    expect(localStorage.getItem(PANEL_STORAGE_KEYS.toc)).toBe('true')
  }, 20_000)
})
