import {
  ArrowRight,
  BookOpen,
  Database,
  GraduationCap,
  Layers,
  type LucideIcon,
} from 'lucide-react'
import { Link } from 'react-router'
import { Badge, PageMeta } from '@/components/ui/Page'
import { content } from '@/features/content/loader'
import { paths } from '@/features/content/urls'

export function HomePage() {
  const totalTopics = content.subjects.reduce((sum, subject) => sum + subject.topics.length, 0)
  const firstCycle = content.cycles[0]

  return (
    <div className="mx-auto max-w-6xl">
      <PageMeta
        title="Aula Abierta"
        description="Apuntes, ejercicios y recursos de informática para alumnado de Formación Profesional."
      />

      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-brand-50 via-white to-slate-50 px-6 py-12 sm:px-10 dark:border-slate-800 dark:from-brand-950/40 dark:via-slate-900 dark:to-slate-950">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-brand-400/20 blur-3xl dark:bg-brand-500/10"
        />
        <div className="relative max-w-2xl">
          <Badge variant="brand">Contenido educativo abierto</Badge>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
            Apuntes y ejercicios de informática, siempre a mano
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
            Material de los módulos de Formación Profesional organizado por ciclo, curso y
            asignatura. Cada tema incluye explicaciones, ejemplos y ejercicios con la solución
            oculta para practicar sin mirar.
          </p>
          {firstCycle ? (
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to={paths.cycle(firstCycle)}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
              >
                Explorar {firstCycle.siglas}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
              <span className="text-sm text-slate-500 dark:text-slate-400">
                Nuevos módulos en camino
              </span>
            </div>
          ) : null}
        </div>
      </section>

      <dl className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Stat icon={GraduationCap} label="Ciclos" value={content.cycles.length} />
        <Stat icon={Database} label="Módulos" value={content.subjects.length} />
        <Stat icon={BookOpen} label="Temas" value={totalTopics} />
      </dl>

      <section className="mt-12">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              Ciclos disponibles
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Elige un ciclo para ver sus cursos y módulos.
            </p>
          </div>
        </div>

        {content.cycles.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
            Todavía no hay ciclos publicados.
          </div>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {content.cycles.map((cycle) => {
              const subjects = cycle.courses.reduce(
                (sum, course) => sum + course.subjects.length,
                0,
              )
              const topics = cycle.courses.reduce(
                (sum, course) =>
                  sum +
                  course.subjects.reduce((inner, subject) => inner + subject.topics.length, 0),
                0,
              )

              return (
                <li key={cycle.slug}>
                  <Link
                    to={paths.cycle(cycle)}
                    className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-brand-500/50"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="inline-flex items-center rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold tracking-widest text-white dark:bg-slate-800">
                        {cycle.siglas}
                      </span>
                      <ArrowRight
                        className="size-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-brand-600 dark:group-hover:text-brand-400"
                        aria-hidden
                      />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-slate-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">
                      {cycle.nombre}
                    </h3>
                    {cycle.familia ? (
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {cycle.familia}
                      </p>
                    ) : null}
                    {cycle.descripcion ? (
                      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        {cycle.descripcion}
                      </p>
                    ) : null}
                    <p className="mt-auto flex items-center gap-4 pt-5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <Layers className="size-3.5" aria-hidden />
                        {cycle.courses.length} cursos
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Database className="size-3.5" aria-hidden />
                        {subjects} módulos
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <BookOpen className="size-3.5" aria-hidden />
                        {topics} temas
                      </span>
                    </p>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}

function Stat({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: number }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-900/60">
      <span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="flex flex-col-reverse">
        <dt className="text-xs text-slate-500 dark:text-slate-400">{label}</dt>
        <dd className="text-xl font-bold text-slate-900 dark:text-white">{value}</dd>
      </div>
    </div>
  )
}
