import { Info, OctagonExclamationPoint, TriangleExclamationPoint } from 'lucide-react'
import type { ComponentPropsWithoutRef, ElementType } from 'react'

export type CalloutVariant = 'nota' | 'aviso' | 'peligro'

interface CalloutProps {
  variant: CalloutVariant
  title?: string
  children: ComponentPropsWithoutRef<'div'>['children']
}

const STYLES: Record<
  CalloutVariant,
  { icon: ElementType; label: string; classes: string; iconClasses: string }
> = {
  nota: {
    icon: Info,
    label: 'Nota',
    classes:
      'border-brand-200 bg-brand-50/70 dark:border-brand-500/30 dark:bg-brand-500/10',
    iconClasses: 'text-brand-600 dark:text-brand-300',
  },
  aviso: {
    icon: TriangleExclamationPoint,
    label: 'Aviso',
    classes:
      'border-amber-300 bg-amber-50/80 dark:border-amber-500/40 dark:bg-amber-500/10',
    iconClasses: 'text-amber-600 dark:text-amber-300',
  },
  peligro: {
    icon: OctagonExclamationPoint,
    label: 'Importante',
    classes: 'border-rose-300 bg-rose-50/80 dark:border-rose-500/40 dark:bg-rose-500/10',
    iconClasses: 'text-rose-600 dark:text-rose-300',
  },
}

export function Callout({ variant, title, children }: CalloutProps) {
  const style = STYLES[variant]
  const Icon = style.icon

  return (
    <aside className={`my-6 rounded-xl border p-4 ${style.classes}`}>
      <div className="not-prose mb-1 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
        <Icon className={`size-4.5 shrink-0 ${style.iconClasses}`} aria-hidden />
        {title ?? style.label}
      </div>
      <div className="prose-p:my-1 prose-p:text-sm prose-p:text-slate-700 prose-ul:my-2 prose-li:my-0.5 dark:prose-p:text-slate-300">
        {children}
      </div>
    </aside>
  )
}
