import { Menu } from 'lucide-react'
import { Link } from 'react-router'
import { ThemeToggle } from './ThemeToggle'

interface TopbarProps {
  onOpenMenu: () => void
  menuOpen: boolean
}

export function Topbar({ onOpenMenu, menuOpen }: TopbarProps) {
  return (
    <header
      aria-label="Cabecera principal"
      className="sticky top-0 z-30 border-b border-slate-200 bg-white/85 backdrop-blur-md dark:border-line dark:bg-canvas/80"
    >
      <div className="mx-auto flex h-16 w-full max-w-[1500px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onOpenMenu}
          className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 lg:hidden dark:border-line dark:text-body dark:hover:bg-panel-muted"
          aria-label="Abrir menú de contenidos"
          aria-expanded={menuOpen}
          aria-controls="temario"
        >
          <Menu className="size-5" aria-hidden />
        </button>

        <Link
          to="/"
          className="rounded text-sm font-bold tracking-tight text-slate-900 transition hover:text-brand-700 dark:text-ink dark:hover:text-brand-300"
        >
          Aula Abierta
        </Link>

        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
