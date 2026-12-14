import { ChevronDown, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { content } from '@/features/content/loader'
import { paths } from '@/features/content/urls'

interface SidebarProps {
  open: boolean
  desktopCollapsed: boolean
  onClose: () => void
  onNavigate: () => void
}

export function Sidebar({ open, desktopCollapsed, onClose, onNavigate }: SidebarProps) {
  const params = useParams()
  const activeCycle = params.cycleSlug
  const activeCourse = params.courseNumber
  const activeSubject = params.subjectSlug
  const activeTopic = params.topicSlug

  const [manualOpen, setManualOpen] = useState<Record<string, boolean>>({})

  function isExpanded(slug: string): boolean {
    return manualOpen[slug] ?? slug === activeCycle
  }

  function toggleCycle(slug: string) {
    setManualOpen((current) => ({ ...current, [slug]: !(current[slug] ?? slug === activeCycle) }))
  }

  const desktopClasses = desktopCollapsed
    ? 'lg:hidden'
    : 'lg:visible lg:sticky lg:top-16 lg:z-0 lg:h-[calc(100vh-4rem)] lg:translate-x-0'

  return (
    <>
      <div
        onClick={onClose}
        aria-hidden
        className={`fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden ${
          open ? 'block' : 'hidden'
        }`}
      />

      <aside
        id="temario"
        aria-label="Temario"
        className={`fixed inset-y-0 left-0 z-50 flex w-72 shrink-0 flex-col border-r border-slate-200 bg-white transition-[transform,visibility] duration-200 dark:border-slate-800 dark:bg-slate-950 ${desktopClasses} ${
          open ? 'visible translate-x-0' : 'invisible -translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800 lg:h-14">
          <span className="text-[0.7rem] font-bold tracking-widest text-slate-500 uppercase dark:text-slate-400">
            Temario
          </span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 lg:hidden dark:hover:bg-slate-900"
            aria-label="Cerrar menú"
          >
            <X className="size-4.5" aria-hidden />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4">
          <nav aria-label="Ciclos y asignaturas">
            {content.cycles.map((cycle) => {
              const expanded = isExpanded(cycle.slug)
              const isActiveCycle = cycle.slug === activeCycle

              return (
                <div key={cycle.slug} className="mb-1.5">
                  <div className="flex items-center gap-1">
                    <Link
                      to={paths.cycle(cycle)}
                      onClick={onNavigate}
                      aria-current={isActiveCycle && !activeSubject ? 'page' : undefined}
                      title={cycle.nombre}
                      className={`flex min-w-0 flex-1 items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-semibold transition ${
                        isActiveCycle
                          ? 'bg-brand-50 text-brand-900 dark:bg-brand-500/10 dark:text-brand-200'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900'
                      }`}
                    >
                      <span
                        aria-hidden
                        className="grid size-7 shrink-0 place-items-center rounded-md bg-slate-900 text-[0.62rem] font-bold tracking-wide text-white dark:bg-slate-800"
                      >
                        {cycle.siglas}
                      </span>
                      <span className="truncate">{cycle.siglas}</span>
                      <span className="ml-auto shrink-0 text-[0.68rem] font-normal text-slate-400 dark:text-slate-500">
                        {cycle.courses.length} cursos
                      </span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleCycle(cycle.slug)}
                      aria-expanded={expanded}
                      aria-controls={`cycle-${cycle.slug}`}
                      aria-label={`${expanded ? 'Ocultar' : 'Mostrar'} asignaturas de ${cycle.siglas}`}
                      className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-900 dark:hover:text-slate-200"
                    >
                      <ChevronDown
                        className={`size-4 transition-transform ${expanded ? 'rotate-180' : ''}`}
                        aria-hidden
                      />
                    </button>
                  </div>

                  <div
                    id={`cycle-${cycle.slug}`}
                    hidden={!expanded}
                    className="mt-1 ml-3.5 border-l border-slate-200 pl-3 dark:border-slate-800"
                  >
                    {cycle.courses.map((course) => (
                      <div key={course.numero} className="mb-3">
                        <p className="mb-1 px-1.5 text-[0.68rem] font-bold tracking-widest text-slate-400 uppercase dark:text-slate-500">
                          {course.nombre}
                        </p>
                        <ul className="space-y-0.5">
                          {course.subjects.map((subject) => {
                            const subjectActive =
                              isActiveCycle &&
                              String(course.numero) === activeCourse &&
                              subject.slug === activeSubject

                            return (
                              <li key={subject.slug}>
                                <Link
                                  to={paths.subject(cycle, course, subject)}
                                  onClick={onNavigate}
                                  aria-current={subjectActive && !activeTopic ? 'page' : undefined}
                                  className={`flex items-center gap-2 rounded-md px-1.5 py-1.5 text-sm transition ${
                                    subjectActive
                                      ? 'bg-slate-100 font-medium text-slate-900 dark:bg-slate-800/80 dark:text-white'
                                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200'
                                  }`}
                                >
                                  <span className="min-w-0 flex-1 truncate">{subject.nombre}</span>
                                  <span className="shrink-0 rounded bg-slate-100 px-1.5 text-[0.65rem] text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                                    {subject.topics.length}
                                  </span>
                                </Link>

                                {subjectActive && subject.topics.length > 0 ? (
                                  <ul className="mt-1 mb-2 ml-1 space-y-0.5 border-l border-slate-200 pl-2 dark:border-slate-800">
                                    {subject.topics.map((topic) => {
                                      const topicActive = topic.slug === activeTopic
                                      return (
                                        <li key={topic.slug}>
                                          <Link
                                            to={paths.topic(cycle, course, subject, topic)}
                                            onClick={onNavigate}
                                            aria-current={topicActive ? 'page' : undefined}
                                            className={`block rounded px-1.5 py-1 text-[0.8rem] leading-snug transition ${
                                              topicActive
                                                ? 'font-medium text-brand-700 dark:text-brand-300'
                                                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                                            }`}
                                          >
                                            {topic.title}
                                          </Link>
                                        </li>
                                      )
                                    })}
                                  </ul>
                                ) : null}
                              </li>
                            )
                          })}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </nav>
        </div>
      </aside>
    </>
  )
}
