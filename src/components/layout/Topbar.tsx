import { BookOpen, Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { Link } from 'react-router'
import { ThemeToggle } from './ThemeToggle'

interface TopbarProps {
  onOpenMenu: () => void
  menuOpen: boolean
  sidebarOpen: boolean
  onToggleSidebar: () => void
}

export function Topbar({ onOpenMenu, menuOpen, sidebarOpen, onToggleSidebar }: TopbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/85 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/80">
      <div className="mx-auto flex h-16 w-full max-w-[1500px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onOpenMenu}
          className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 lg:hidden dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900"
          aria-label="Abrir menú de contenidos"
          aria-expanded={menuOpen}
          aria-controls="temario"
        >
          <Menu className="size-5" aria-hidden />
        </button>

        <button
          type="button"
          onClick={onToggleSidebar}
          className="hidden size-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 lg:inline-flex dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900"
          aria-label={sidebarOpen ? 'Ocultar temario' : 'Mostrar temario'}
          title={sidebarOpen ? 'Ocultar temario' : 'Mostrar temario'}
          aria-expanded={sidebarOpen}
          aria-controls="temario"
        >
          {sidebarOpen ? (
            <PanelLeftClose className="size-5" aria-hidden />
          ) : (
            <PanelLeftOpen className="size-5" aria-hidden />
          )}
        </button>

        <Link to="/" className="group flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-brand-400 to-teal-600 text-slate-950 shadow-sm">
            <BookOpen className="size-5" aria-hidden />
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-bold tracking-tight text-slate-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">
              Aula Abierta
            </span>
            <span className="hidden text-[0.7rem] text-slate-500 sm:block dark:text-slate-400">
              Informática · Formación Profesional
            </span>
          </span>
        </Link>

        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
