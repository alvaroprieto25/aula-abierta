import { useParams } from 'react-router'
import { SubjectCard } from '@/components/content/SubjectCard'
import { Badge, Breadcrumbs, PageHeading, PageMeta } from '@/components/ui/Page'
import { findCourse, findCycle } from '@/features/content/build'
import { content } from '@/features/content/loader'
import { paths } from '@/features/content/urls'
import { NotFoundPage } from './NotFoundPage'

export function CoursePage() {
  const { cycleSlug, courseNumber } = useParams()
  const cycle = findCycle(content, cycleSlug)
  const course = findCourse(cycle, courseNumber)

  if (!cycle || !course) {
    return (
      <NotFoundPage
        title="Curso no encontrado"
        message="Ese curso no existe en el ciclo seleccionado."
      />
    )
  }

  return (
    <div className="mx-auto max-w-6xl">
      <PageMeta title={`${course.nombre} · ${cycle.siglas}`} />
      <Breadcrumbs
        items={[
          { label: 'Inicio', to: paths.home },
          { label: cycle.siglas, to: paths.cycle(cycle) },
          { label: course.nombre },
        ]}
      />

      <PageHeading eyebrow={cycle.nombre} title={course.nombre}>
        <div className="mt-4 flex flex-wrap gap-2">
          <Badge variant="brand">{cycle.siglas}</Badge>
          <Badge variant="outline">{course.subjects.length} módulos</Badge>
        </div>
      </PageHeading>

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {course.subjects.length === 0 ? (
          <li className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 sm:col-span-2 xl:col-span-3 dark:border-slate-700 dark:text-slate-400">
            Todavía no hay módulos publicados en este curso.
          </li>
        ) : (
          course.subjects.map((subject) => (
            <li key={subject.slug}>
              <SubjectCard cycle={cycle} course={course} subject={subject} />
            </li>
          ))
        )}
      </ul>
    </div>
  )
}
