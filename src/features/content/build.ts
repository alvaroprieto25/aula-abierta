import { z } from 'zod'
import {
  cycleSchema,
  slugSchema,
  subjectSchema,
  topicMetaSchema,
  type CycleMeta,
  type SubjectMeta,
  type TopicMeta,
} from './schema'

export interface ContentFile {
  /** Ruta absoluta que devuelve `import.meta.glob`, p. ej. `/content/ciclos/dam.json`. */
  path: string
  data: unknown
}

export interface TopicSummary {
  slug: string
  title: string
  description?: string
  duracion?: string
  resultados: string[]
  tags: string[]
  draft: boolean
  order: number
  /** Ruta del módulo de cuerpo que se carga de forma perezosa. */
  filePath: string
}

export interface Subject {
  slug: string
  nombre: string
  codigo?: string
  descripcion?: string
  horas?: number
  resultados: string[]
  topics: TopicSummary[]
}

export interface Course {
  numero: number
  nombre: string
  subjects: Subject[]
}

export interface Cycle {
  slug: string
  nombre: string
  siglas: string
  familia?: string
  descripcion?: string
  orden: number
  courses: Course[]
}

export interface ContentIndex {
  cycles: Cycle[]
  subjects: Subject[]
}

interface BuildInput {
  cycles: ContentFile[]
  subjects: ContentFile[]
  topics: ContentFile[]
}

interface BuildOptions {
  /** En desarrollo mostramos los borradores; en producción se ocultan. */
  includeDrafts?: boolean
}

const CYCLE_PATH = /\/content\/ciclos\/([^/]+)\.json$/
const SUBJECT_PATH = /\/content\/asignaturas\/([^/]+)\/asignatura\.json$/
const TOPIC_PATH = /\/content\/asignaturas\/([^/]+)\/temas\/(.+)\.md$/
const ORDER_PREFIX = /^(\d+)[-_. ]+/

function parse<T>(schema: z.ZodType<T>, data: unknown, path: string, label: string): T {
  const result = schema.safeParse(data)
  if (result.success) return result.data

  const details = result.error.issues
    .map((issue) => {
      const field = issue.path.length > 0 ? issue.path.join('.') : '(raíz)'
      return `  - ${field}: ${issue.message}`
    })
    .join('\n')

  throw new Error(`${label} inválido en ${path}\n${details}`)
}

function slugFromCyclePath(path: string): string {
  const match = CYCLE_PATH.exec(path)
  if (!match?.[1]) {
    throw new Error(
      `No se pudo deducir el identificador del ciclo a partir de "${path}". ` +
        'Debe estar en content/ciclos/<slug>.json',
    )
  }
  return match[1]
}

function slugFromSubjectPath(path: string): string {
  const match = SUBJECT_PATH.exec(path)
  if (!match?.[1]) {
    throw new Error(
      `No se pudo deducir el identificador de la asignatura a partir de "${path}". ` +
        'Debe estar en content/asignaturas/<slug>/asignatura.json',
    )
  }
  return match[1]
}

function toTopic(path: string, data: unknown, includeDrafts: boolean): TopicSummary | null {
  const match = TOPIC_PATH.exec(path)
  if (!match?.[1] || !match[2]) {
    throw new Error(
      `No se pudo deducir la asignatura y el archivo del tema a partir de "${path}". ` +
        'Los temas deben estar en content/asignaturas/<slug>/temas/<NN-slug>.md',
    )
  }

  const meta: TopicMeta = parse(topicMetaSchema, data, path, 'Frontmatter del tema')
  if (meta.draft && !includeDrafts) return null

  const fileName = match[2]
  const orderMatch = ORDER_PREFIX.exec(fileName)
  const order = orderMatch?.[1] ? Number.parseInt(orderMatch[1], 10) : 9999
  const derivedSlug = fileName.replace(ORDER_PREFIX, '')
  const slug = meta.slug ?? derivedSlug

  const slugResult = slugSchema.safeParse(slug)
  if (!slugResult.success) {
    throw new Error(
      `Identificador de tema inválido "${slug}" en ${path}. ` +
        'Usa minúsculas, números y guiones (por ejemplo 03-ficheros.md).',
    )
  }

  return {
    slug,
    title: meta.title,
    description: meta.description,
    duracion: meta.duracion,
    resultados: meta.resultados ?? [],
    tags: meta.tags ?? [],
    draft: meta.draft,
    order,
    filePath: path,
  }
}

function compareTopics(a: TopicSummary, b: TopicSummary): number {
  return a.order - b.order || a.title.localeCompare(b.title, 'es')
}

export function buildContentIndex(input: BuildInput, options: BuildOptions = {}): ContentIndex {
  const includeDrafts = options.includeDrafts ?? false

  const subjectsBySlug = new Map<string, Subject>()

  for (const file of input.subjects) {
    const slug = slugFromSubjectPath(file.path)
    const meta: SubjectMeta = parse(subjectSchema, file.data, file.path, 'Metadatos de asignatura')

    subjectsBySlug.set(slug, {
      slug,
      nombre: meta.nombre,
      codigo: meta.codigo,
      descripcion: meta.descripcion,
      horas: meta.horas,
      resultados: meta.resultados ?? [],
      topics: [],
    })
  }

  const seenTopicSlugs = new Map<string, string>()

  for (const file of input.topics) {
    const match = TOPIC_PATH.exec(file.path)
    if (!match?.[1]) {
      throw new Error(`Ruta de tema no válida: ${file.path}`)
    }
    const subjectSlug = match[1]
    const subject = subjectsBySlug.get(subjectSlug)
    if (!subject) {
      throw new Error(
        `El tema "${file.path}" pertenece a la asignatura "${subjectSlug}", ` +
          `pero no existe content/asignaturas/${subjectSlug}/asignatura.json.`,
      )
    }

    const topic = toTopic(file.path, file.data, includeDrafts)
    if (!topic) continue

    const key = `${subjectSlug}/${topic.slug}`
    const duplicate = seenTopicSlugs.get(key)
    if (duplicate) {
      throw new Error(
        `Identificador de tema duplicado "${topic.slug}" en la asignatura "${subjectSlug}":\n` +
          `  - ${duplicate}\n  - ${file.path}\n` +
          'Renombra uno de los archivos o usa el campo "slug" del frontmatter.',
      )
    }
    seenTopicSlugs.set(key, file.path)
    subject.topics.push(topic)
  }

  for (const subject of subjectsBySlug.values()) {
    subject.topics.sort(compareTopics)
  }

  const cycles: Cycle[] = []

  for (const file of input.cycles) {
    const slug = slugFromCyclePath(file.path)
    const meta: CycleMeta = parse(cycleSchema, file.data, file.path, 'Metadatos del ciclo')

    const courses: Course[] = meta.cursos
      .slice()
      .sort((a, b) => a.numero - b.numero)
      .map((course) => ({
        numero: course.numero,
        nombre: course.nombre ?? `${course.numero}º curso`,
        subjects: course.asignaturas.map((subjectSlug) => {
          const subject = subjectsBySlug.get(subjectSlug)
          if (!subject) {
            const available = [...subjectsBySlug.keys()].sort().join(', ') || '(ninguna)'
            throw new Error(
              `El ciclo "${slug}" (${file.path}) referencia la asignatura "${subjectSlug}", ` +
                `pero no existe content/asignaturas/${subjectSlug}/asignatura.json.\n` +
                `Asignaturas disponibles: ${available}`,
            )
          }
          return subject
        }),
      }))

    cycles.push({
      slug,
      nombre: meta.nombre,
      siglas: meta.siglas,
      familia: meta.familia,
      descripcion: meta.descripcion,
      orden: meta.orden,
      courses,
    })
  }

  cycles.sort((a, b) => a.orden - b.orden || a.siglas.localeCompare(b.siglas, 'es'))

  return {
    cycles,
    subjects: [...subjectsBySlug.values()].sort((a, b) =>
      a.nombre.localeCompare(b.nombre, 'es'),
    ),
  }
}

export function findCycle(index: ContentIndex, slug: string | undefined): Cycle | undefined {
  return index.cycles.find((cycle) => cycle.slug === slug)
}

export function findCourse(cycle: Cycle | undefined, numero: string | undefined): Course | undefined {
  if (!cycle || !numero) return undefined
  return cycle.courses.find((course) => String(course.numero) === numero)
}

export function findSubject(course: Course | undefined, slug: string | undefined): Subject | undefined {
  return course?.subjects.find((subject) => subject.slug === slug)
}

export function findTopic(subject: Subject | undefined, slug: string | undefined): TopicSummary | undefined {
  return subject?.topics.find((topic) => topic.slug === slug)
}

export function getTopicNeighbours(
  subject: Subject,
  topicSlug: string,
): { previous?: TopicSummary; next?: TopicSummary } {
  const index = subject.topics.findIndex((topic) => topic.slug === topicSlug)
  if (index === -1) return {}
  return {
    previous: index > 0 ? subject.topics[index - 1] : undefined,
    next: index < subject.topics.length - 1 ? subject.topics[index + 1] : undefined,
  }
}

export function countTopics(subject: Subject): number {
  return subject.topics.length
}
