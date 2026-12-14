import { useEffect, useState } from 'react'

export const PANEL_STORAGE_KEYS = {
  sidebar: 'aula-sidebar-open',
  toc: 'aula-toc-open',
} as const

function readBoolean(key: string, fallback: boolean): boolean {
  try {
    const stored = localStorage.getItem(key)
    if (stored === 'true') return true
    if (stored === 'false') return false
  } catch {
    /* localStorage puede estar deshabilitado. */
  }
  return fallback
}

/**
 * Guarda una preferencia booleana en localStorage. Si el almacenamiento no
 * está disponible, la interfaz sigue funcionando con el valor en memoria.
 */
export function usePersistentBoolean(key: string, fallback: boolean) {
  const [value, setValue] = useState(() => readBoolean(key, fallback))

  useEffect(() => {
    try {
      localStorage.setItem(key, String(value))
    } catch {
      /* La preferencia no se persiste, pero el panel sigue funcionando. */
    }
  }, [key, value])

  return [value, setValue] as const
}
