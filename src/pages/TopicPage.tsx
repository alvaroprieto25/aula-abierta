import { ArrowLeft, ArrowRight, Clock } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { Markdown } from '@/components/content/Markdown'
import { TableOfContents, type Heading } from '@/components/content/TableOfContents'
import { Badge, Breadcrumbs, PageHeading, PageMeta } from '@/components/ui/Page'
import {
  findCourse,
  findCycle,
  findSubject,
  findTopic,
  getTopicNeighbours,
} from '@/features/content/build'
import { content, loadTopicBody } from '@/features/content/loader'
import { paths } from '@/features/content/urls'
import { NotFoundPage } from './NotFoundPage'

export function TopicPage() {
  const { cycleSlug, courseNumber, subjectSlug, topicSlug } = useParams()
  const location = useLocation()
  const cycle = findCycle(content, cycleSlug)
  const course = findCourse(cycle, courseNumber)
  const subject = findSubject(course, subjectSlug)
  const topic = findTopic(subject, topicSlug)

  const [loaded, setLoaded] = useState<{ path: string; body?: string; error?: string } | null>(null)
  const [headings, setHeadings] = useState<Heading[]>([])
  const articleRef = useRef<HTMLDivElement>(null)

  const filePath = topic?.filePath

  useEffect(() => {
    if (!filePath) return
    let cancelled = false

    loadTopicBody(filePath)
      .then((text) => {
        if (!cancelled) setLoaded({ path: filePath, body: text })
      })
      .catch((reason: unknown) => {
        if (!cancelled) {
          setLoaded({
            path: filePath,
            error: reason instanceof Error ? reason.message : 'No se pudo cargar el tema.',
          })
        }
      })

    return () => {
      cancelled = true
    }
  }, [filePath])

  const current = loaded?.path === filePath ? loaded : null
  const body = current?.body ?? null
  const error = current?.error ?? null

  useEffect(() => {
    if (!body || !articleRef.current) {
      setHeadings([])
      return
    }

    const elements = articleRef.current.querySelectorAll<HTMLElement>('h2[id], h3[id]')
    setHeadings(
      Array.from(elements, (element) => ({
        id: element.id,
        text: element.textContent ?? '',
        level: Number(element.tagName.slice(1)),
      })),
    )
  }, [body])

  useEffect(() => {
    if (!body || !location.hash) return

    const raw = location.hash.slice(1)
    let id = raw
    try {
      id = decodeURIComponent(raw)
    } catch {
      // Si el fragmento no es válido, se usa el valor tal cual.
    }

    document.getElementById(id)?.scrollIntoView?.({ block: 'start' })
  }, [body, location.hash])

  if (!cycle || !course || !subject || !topic) {
    return (
      <NotFoundPage
        title="Tema no encontrado"
        message="Ese tema no existe o todavía no está publicado."
      />
    )
  }

  const { previous, next } = getTopicNeighbours(subject, topic.slug)

  return (
    <div className="mx-auto max-w-6xl">
      <PageMeta title={topic.title} description={topic.description} />
      <Breadcrumbs
        items={[
          { label: 'Inicio', to: paths.home },
          { label: cycle.siglas, to: paths.cycle(cycle) },
          { label: course.nombre, to: paths.course(cycle, course) },
          { label: subject.nombre, to: paths.subject(cycle, course, subject) },
          { label: topic.title },
        ]}
      />

      <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_15rem] xl:gap-12">
        <div className="min-w-0">
          <div className="max-w-3xl">
            <PageHeading
              eyebrow={`${subject.nombre} · ${course.nombre}`}
              title={topic.title}
              description={topic.description}
            >
              <div className="mt-4 flex flex-wrap gap-2">
                {topic.duracion ? (
                  <Badge>
                    <Clock className="size-3.5" aria-hidden />
                    {topic.duracion}
                  </Badge>
                ) : null}
                {topic.resultados.map((resultado) => (
                  <Badge key={resultado} variant="brand">
                    {resultado}
                  </Badge>
                ))}
                {topic.tags.map((tag) => (
                  <Badge key={tag} variant="outline">
                    {tag}
                  </Badge>
                ))}
              </div>
            </PageHeading>

            {error ? (
              <div
                role="alert"
                className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-900 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200"
              >
                {error}
              </div>
            ) : null}

            {!body && !error ? <ArticleSkeleton /> : null}

            {body ? (
              <div ref={articleRef}>
                <Markdown
                  source={body}
                  className="prose prose-slate max-w-none dark:prose-invert"
                />
              </div>
            ) : null}
          </div>

          {body ? (
            <nav
              aria-label="Temas anterior y siguiente"
              className="mt-12 grid max-w-3xl gap-3 border-t border-slate-200 pt-6 sm:grid-cols-2 dark:border-slate-800"
            >
              {previous ? (
                <Link
                  to={paths.topic(cycle, course, subject, previous)}
                  className="group rounded-xl border border-slate-200 bg-white p-4 transition hover:border-brand-300 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-brand-500/50"
                >
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <ArrowLeft className="size-3.5" aria-hidden />
                    Anterior
                  </span>
                  <span className="mt-1 block text-sm font-medium text-slate-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">
                    {previous.title}
                  </span>
                </Link>
              ) : (
                <span />
              )}

              {next ? (
                <Link
                  to={paths.topic(cycle, course, subject, next)}
                  className="group rounded-xl border border-slate-200 bg-white p-4 text-right transition hover:border-brand-300 sm:col-start-2 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-brand-500/50"
                >
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    Siguiente
                    <ArrowRight className="size-3.5" aria-hidden />
                  </span>
                  <span className="mt-1 block text-sm font-medium text-slate-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">
                    {next.title}
                  </span>
                </Link>
              ) : null}
            </nav>
          ) : null}
        </div>

        <aside className="hidden xl:block">
          <div className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto pb-8">
            <TableOfContents headings={headings} />
          </div>
        </aside>
      </div>
    </div>
  )
}

function ArticleSkeleton() {
  return (
    <div aria-hidden className="animate-pulse space-y-4">
      <div className="h-4 w-11/12 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="h-4 w-10/12 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="h-4 w-9/12 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="mt-8 h-4 w-7/12 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="h-4 w-11/12 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="h-4 w-8/12 rounded bg-slate-200 dark:bg-slate-800" />
    </div>
  )
}
