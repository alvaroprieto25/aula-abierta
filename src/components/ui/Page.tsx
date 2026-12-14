import { ChevronRight } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { Link } from 'react-router'

export interface Crumb {
  label: string
  to?: string
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Migas de pan" className="mb-4">
      <ol className="flex flex-wrap items-center gap-1 text-sm text-slate-500 dark:text-slate-400">
        {items.map((item, index) => {
          const last = index === items.length - 1
          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-1">
              {index > 0 ? <ChevronRight className="size-3.5 opacity-60" aria-hidden /> : null}
              {item.to && !last ? (
                <Link
                  to={item.to}
                  className="rounded transition hover:text-slate-900 dark:hover:text-white"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={last ? 'page' : undefined}
                  className="text-slate-700 dark:text-slate-300"
                >
                  {item.label}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

const DEFAULT_DESCRIPTION =
  'Aula Abierta: apuntes, ejercicios y recursos de informática para alumnado de FP.'

export function PageMeta({ title, description }: { title: string; description?: string }) {
  const documentTitle =
    title === 'Aula Abierta' || title.endsWith('· Aula Abierta') ? title : `${title} · Aula Abierta`

  // Actualizamos las etiquetas que ya existen en index.html. Si las
  // renderizáramos con React 19, se añadirían junto a las estáticas y el
  // documento acabaría con dos <title> y dos <meta name="description">.
  useEffect(() => {
    document.title = documentTitle
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', description ?? DEFAULT_DESCRIPTION)
  }, [documentTitle, description])

  return null
}

export function PageHeading({
  eyebrow,
  title,
  description,
  actions,
  children,
}: {
  eyebrow?: string
  title: string
  description?: string
  actions?: ReactNode
  children?: ReactNode
}) {
  return (
    <header className="mb-8">
      {eyebrow ? (
        <p className="mb-2 text-xs font-bold tracking-widest text-brand-700 uppercase dark:text-brand-300">
          {eyebrow}
        </p>
      ) : null}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            {title}
          </h1>
          {description ? (
            <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-400">
              {description}
            </p>
          ) : null}
        </div>
        {actions}
      </div>
      {children}
    </header>
  )
}

export function Badge({
  children,
  variant = 'neutral',
}: {
  children: ReactNode
  variant?: 'neutral' | 'brand' | 'outline'
}) {
  const styles = {
    neutral: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    brand: 'bg-brand-100 text-brand-800 dark:bg-brand-500/15 dark:text-brand-200',
    outline: 'border border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-400',
  }

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${styles[variant]}`}
    >
      {children}
    </span>
  )
}
