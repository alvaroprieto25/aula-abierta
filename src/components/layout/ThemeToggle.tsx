import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/features/theme/useTheme'

export function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const dark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? 'Cambiar al tema claro' : 'Cambiar al tema oscuro'}
      title={dark ? 'Tema claro' : 'Tema oscuro'}
      className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:border-line dark:bg-panel dark:text-muted dark:hover:bg-panel-strong dark:hover:text-ink"
    >
      {dark ? <Sun className="size-4.5" aria-hidden /> : <Moon className="size-4.5" aria-hidden />}
    </button>
  )
}
