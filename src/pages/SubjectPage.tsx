import { Clock, FileText } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { Badge, Breadcrumbs, PageHeading, PageMeta } from '@/components/ui/Page'
import { findCourse, findCycle, findSubject } from '@/features/content/build'
import { content } from '@/features/content/loader'
import { paths } from '@/features/content/urls'
import { NotFoundPage } from './NotFoundPage'

export function SubjectPage() {
  const { cycleSlug, courseNumber, subjectSlug } = useParams()
  const cycle = findCycle(content, cycleSlug)
  const course = findCourse(cycle, courseNumber)
  const subject = findSubject(course, subjectSlug)

  if (!cycle || !course || !subject) {
    return (
      <NotFoundPage
        title="Módulo no encontrado"
        message="Ese módulo no existe o ya no está disponible en este curso."
      />
    )
  }

  return (
    <div className="mx-auto max-w-5xl">
      <PageMeta title={subject.nombre} description={subject.descripcion} />
      <Breadcrumbs
        items={[
          { label: 'Inicio', to: paths.home },
          { label: cycle.siglas, to: paths.cycle(cycle) },
          { label: course.nombre, to: paths.course(cycle, course) },
          { label: subject.nombre },
        ]}
      />

      <PageHeading
        eyebrow={`${course.nombre} · ${cycle.siglas}`}
        title={subject.nombre}
        description={subject.descripcion}
      >
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {subject.codigo ? <Badge variant="brand">Código {subject.codigo}</Badge> : null}
          {subject.horas ? (
            <Badge>
              <Clock className="size-3.5" aria-hidden />
              {subject.horas} horas
            </Badge>
          ) : null}
          <Badge>
            <FileText className="size-3.5" aria-hidden />
            {subject.topics.length} {subject.topics.length === 1 ? 'tema' : 'temas'}
          </Badge>
        </div>
      </PageHeading>

      {subject.resultados.length > 0 ? (
        <section className="mb-10 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/60">
          <h2 className="text-sm font-bold tracking-wide text-slate-900 uppercase dark:text-white">
            Resultados de aprendizaje
          </h2>
          <ol className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
            {subject.resultados.map((resultado, index) => (
              <li key={resultado} className="flex gap-3">
                <span className="mt-0.5 font-mono text-xs text-brand-700 dark:text-brand-300">
                  RA{index + 1}
                </span>
                <span>{resultado}</span>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      <section aria-labelledby="temario">
        <div className="mb-4 flex items-baseline justify-between gap-4 border-b border-slate-200 pb-2 dark:border-slate-800">
          <h2
            id="temario"
            className="text-lg font-bold tracking-tight text-slate-900 dark:text-white"
          >
            Temario
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {subject.topics.length} {subject.topics.length === 1 ? 'tema' : 'temas'}
          </span>
        </div>

        {subject.topics.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
            Todavía no hay temas publicados en este módulo.
          </div>
        ) : (
          <ol className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900/50">
            {subject.topics.map((topic, index) => (
              <li key={topic.slug}>
                <Link
                  to={paths.topic(cycle, course, subject, topic)}
                  className="group flex gap-4 px-5 py-4 transition hover:bg-slate-50 dark:hover:bg-slate-900"
                >
                  <span className="mt-0.5 w-6 shrink-0 font-mono text-xs text-slate-400 dark:text-slate-500">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-slate-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">
                      {topic.title}
                    </span>
                    {topic.description ? (
                      <span className="mt-1 block line-clamp-2 text-sm text-slate-600 dark:text-slate-400">
                        {topic.description}
                      </span>
                    ) : null}
                    <span className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                      {topic.duracion ? (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="size-3.5" aria-hidden />
                          {topic.duracion}
                        </span>
                      ) : null}
                      {topic.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-slate-100 px-2 py-0.5 text-[0.68rem] text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  )
}
