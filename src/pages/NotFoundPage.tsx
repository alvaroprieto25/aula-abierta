import { ArrowLeft, House } from 'lucide-react'
import { Link } from 'react-router'
import { PageMeta } from '@/components/ui/Page'
import { content } from '@/features/content/loader'
import { paths } from '@/features/content/urls'

interface NotFoundPageProps {
  title?: string
  message?: string
}

export function NotFoundPage({
  title = 'Página no encontrada',
  message = 'La dirección que has abierto no existe o el contenido todavía no está publicado.',
}: NotFoundPageProps) {
  return (
    <div className="mx-auto max-w-2xl py-16 text-center">
      <PageMeta title={title} />
      <p className="text-7xl font-bold tracking-tight text-brand-600 sm:text-8xl dark:text-brand-400">
        404
      </p>
      <h1 className="mt-4 text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
        {title}
      </h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">{message}</p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          to={paths.home}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          <House className="size-4" aria-hidden />
          Ir al inicio
        </Link>
        {content.cycles.map((cycle) => (
          <Link
            key={cycle.slug}
            to={paths.cycle(cycle)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {cycle.siglas}
            <ArrowLeft className="size-3.5 rotate-180" aria-hidden />
          </Link>
        ))}
      </div>
    </div>
  )
}
