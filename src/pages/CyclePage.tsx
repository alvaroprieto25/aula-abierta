import { useParams } from 'react-router'
import { SubjectCard } from '@/components/content/SubjectCard'
import { Badge, Breadcrumbs, PageHeading, PageMeta } from '@/components/ui/Page'
import { findCycle } from '@/features/content/build'
import { content } from '@/features/content/loader'
import { paths } from '@/features/content/urls'
import { NotFoundPage } from './NotFoundPage'

export function CyclePage() {
  const { cycleSlug } = useParams()
  const cycle = findCycle(content, cycleSlug)

  if (!cycle) {
    return (
      <NotFoundPage
        title="Ciclo no encontrado"
        message="No existe ningún ciclo con esa dirección. Consulta los ciclos disponibles desde el inicio."
      />
    )
  }

  return (
    <div className="mx-auto max-w-6xl">
      <PageMeta title={cycle.siglas} description={cycle.descripcion} />
      <Breadcrumbs items={[{ label: 'Inicio', to: paths.home }, { label: cycle.siglas }]} />

      <PageHeading
        eyebrow={cycle.familia ?? 'Ciclo formativo'}
        title={cycle.nombre}
        description={cycle.descripcion}
      >
        <div className="mt-4 flex flex-wrap gap-2">
          <Badge variant="brand">{cycle.siglas}</Badge>
          <Badge variant="outline">{cycle.courses.length} cursos</Badge>
        </div>
      </PageHeading>

      <div className="space-y-12">
        {cycle.courses.map((course) => (
          <section key={course.numero} aria-labelledby={`curso-${course.numero}`}>
            <div className="mb-4 flex items-baseline justify-between gap-4 border-b border-slate-200 pb-2 dark:border-slate-800">
              <h2
                id={`curso-${course.numero}`}
                className="text-lg font-bold tracking-tight text-slate-900 dark:text-white"
              >
                {course.nombre}
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {course.subjects.length} módulos
              </span>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {course.subjects.length === 0 ? (
                <li className="rounded-2xl border border-dashed border-slate-300 p-6 text-sm text-slate-500 sm:col-span-2 xl:col-span-3 dark:border-slate-700 dark:text-slate-400">
                  Los módulos de este curso se irán publicando próximamente.
                </li>
              ) : (
                course.subjects.map((subject) => (
                  <li key={subject.slug}>
                    <SubjectCard cycle={cycle} course={course} subject={subject} />
                  </li>
                ))
              )}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
