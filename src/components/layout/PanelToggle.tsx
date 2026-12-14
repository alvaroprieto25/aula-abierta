import { PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen } from 'lucide-react'

interface PanelToggleProps {
  side: 'left' | 'right'
  open: boolean
  label: string
  controls: string
  onToggle: () => void
}

/**
 * Control compartido para plegar y desplegar los paneles laterales. Se coloca
 * en el raíl del propio panel para que el botón permanezca siempre en el mismo
 * sitio, esté abierto o cerrado.
 */
export function PanelToggle({ side, open, label, controls, onToggle }: PanelToggleProps) {
  const Icon = open
    ? side === 'left'
      ? PanelLeftClose
      : PanelRightClose
    : side === 'left'
      ? PanelLeftOpen
      : PanelRightOpen

  const action = open ? 'Ocultar' : 'Mostrar'

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={`${action} ${label}`}
      title={`${action} ${label}`}
      aria-expanded={open}
      aria-controls={controls}
      className="inline-flex size-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-brand-500 dark:border-line dark:bg-panel dark:text-muted dark:hover:bg-panel-muted dark:hover:text-ink"
    >
      <Icon className="size-4.5" aria-hidden />
    </button>
  )
}
