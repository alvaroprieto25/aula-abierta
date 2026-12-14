import { isRouteErrorResponse, Link, useRouteError } from 'react-router'
import { House } from 'lucide-react'
import { paths } from '@/features/content/urls'

export function RouteErrorPage() {
  const error = useRouteError()

  let title = 'Algo ha salido mal'
  let detail = 'Se ha producido un error inesperado al cargar esta página.'

  if (isRouteErrorResponse(error)) {
    title = `${error.status} · ${error.statusText || 'Error'}`
    detail = error.data ? String(error.data) : detail
  } else if (error instanceof Error) {
    detail = error.message
  }

  return (
    <div className="mx-auto max-w-2xl py-20 text-center">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{title}</h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">{detail}</p>
      <Link
        to={paths.home}
        className="mt-8 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
      >
        <House className="size-4" aria-hidden />
        Volver al inicio
      </Link>
    </div>
  )
}
