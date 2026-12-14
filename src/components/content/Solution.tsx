import { Eye, EyeOff, Sparkles } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'

interface SolutionProps {
  children: ReactNode
}

export function Solution({ children }: SolutionProps) {
  const [open, setOpen] = useState(false)
  const contentId = useId()

  return (
    <div className="not-prose my-4 overflow-hidden rounded-xl border border-dashed border-brand-300 bg-brand-50/50 dark:border-brand-500/40 dark:bg-brand-500/5">
      <div className="flex items-center justify-between gap-3 px-4 py-2">
        <span className="flex items-center gap-2 text-[0.7rem] font-bold tracking-widest text-brand-700 uppercase dark:text-brand-300">
          <Sparkles className="size-4" aria-hidden />
          Solución
        </span>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls={contentId}
          className="inline-flex items-center gap-1.5 rounded-lg border border-brand-300 bg-white px-2.5 py-1 text-xs font-medium text-brand-800 transition hover:bg-brand-50 dark:border-brand-500/40 dark:bg-slate-900 dark:text-brand-200 dark:hover:bg-slate-800"
        >
          {open ? <EyeOff className="size-3.5" aria-hidden /> : <Eye className="size-3.5" aria-hidden />}
          {open ? 'Ocultar' : 'Mostrar solución'}
        </button>
      </div>
      <div
        id={contentId}
        inert={!open}
        aria-hidden={!open}
        className={`px-4 pb-4 transition-[filter,opacity] duration-300 ${
          open ? 'blur-0 opacity-100 select-auto' : 'pointer-events-none blur-[6px] opacity-50 select-none'
        }`}
      >
        <div className="prose prose-sm prose-slate max-w-none prose-p:my-2 prose-ul:my-2 prose-ol:my-2 dark:prose-invert">
          {children}
        </div>
      </div>
    </div>
  )
}
