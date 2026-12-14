import { PencilLine } from 'lucide-react'
import type { ReactNode } from 'react'

interface ExerciseProps {
  id?: string
  title?: string
  children: ReactNode
}

export function Exercise({ id, title, children }: ExerciseProps) {
  return (
    <section
      id={id}
      className="not-prose my-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/70"
    >
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-slate-200 bg-slate-50/80 px-5 py-3 dark:border-slate-800 dark:bg-slate-900">
        <PencilLine className="size-4 text-brand-600 dark:text-brand-400" aria-hidden />
        <span className="text-[0.7rem] font-bold tracking-widest text-brand-700 uppercase dark:text-brand-300">
          Ejercicio
        </span>
        {title ? (
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">{title}</h3>
        ) : null}
        {id ? (
          <span className="ml-auto font-mono text-xs text-slate-400 dark:text-slate-500">
            #{id}
          </span>
        ) : null}
      </header>
      <div className="prose prose-slate max-w-none px-5 py-4 prose-p:my-2 prose-ul:my-2 prose-ol:my-2 dark:prose-invert">
        {children}
      </div>
    </section>
  )
}
