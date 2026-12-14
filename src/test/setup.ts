import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'

// jsdom no implementa scrollTo y AppShell lo usa al cambiar de ruta.
window.scrollTo = () => undefined

afterEach(() => {
  cleanup()
  localStorage.clear()
})
