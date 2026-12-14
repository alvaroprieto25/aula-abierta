import { buildContentIndex } from './build'

const cycleFiles = import.meta.glob('/content/ciclos/*.json', {
  eager: true,
  import: 'default',
}) as Record<string, unknown>

const subjectFiles = import.meta.glob('/content/asignaturas/*/asignatura.json', {
  eager: true,
  import: 'default',
}) as Record<string, unknown>

const topicMetaFiles = import.meta.glob('/content/asignaturas/*/temas/*.md', {
  query: '?meta',
  import: 'default',
  eager: true,
}) as Record<string, unknown>

const topicBodyLoaders = import.meta.glob('/content/asignaturas/*/temas/*.md', {
  query: '?body',
  import: 'default',
}) as Record<string, () => Promise<string>>

const toFiles = (modules: Record<string, unknown>) =>
  Object.entries(modules).map(([path, data]) => ({ path, data }))

export const content = buildContentIndex(
  {
    cycles: toFiles(cycleFiles),
    subjects: toFiles(subjectFiles),
    topics: toFiles(topicMetaFiles),
  },
  { includeDrafts: import.meta.env.DEV },
)

export async function loadTopicBody(filePath: string): Promise<string> {
  const loader = topicBodyLoaders[filePath]
  if (!loader) {
    throw new Error(`No se encontró el contenido del tema "${filePath}".`)
  }
  return loader()
}
