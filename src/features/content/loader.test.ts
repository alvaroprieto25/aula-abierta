import { describe, expect, it } from 'vitest'
import { content, loadTopicBody } from './loader'

const allTopics = content.subjects.flatMap((subject) => subject.topics)

describe('loader de contenido real', () => {
  it('descubre el ciclo DAM y sus temas', () => {
    const dam = content.cycles.find((cycle) => cycle.slug === 'dam')
    expect(dam).toBeDefined()
    expect(dam?.siglas).toBe('DAM')

    const subject = dam?.courses.flatMap((course) => course.subjects)[0]
    expect(subject?.slug).toBe('acceso-a-datos')
    expect(subject?.topics).toHaveLength(8)
  })

  it('carga el cuerpo del tema sin el frontmatter', async () => {
    const dam = content.cycles.find((cycle) => cycle.slug === 'dam')
    const subject = dam?.courses.flatMap((course) => course.subjects)[0]
    const firstTopic = subject?.topics[0]

    expect(firstTopic).toBeDefined()
    if (!firstTopic) return

    const body = await loadTopicBody(firstTopic.filePath)
    expect(body.startsWith('---')).toBe(false)
    expect(body).toContain('## Objetivos')
  })

  it.each(allTopics.map((topic) => [topic.slug, topic] as const))(
    'carga el cuerpo del tema %s',
    async (_slug, topic) => {
      const body = await loadTopicBody(topic.filePath)
      expect(body.trim().length).toBeGreaterThan(0)
      expect(body.startsWith('---')).toBe(false)
      expect(body).toMatch(/^##\s+/m)
    },
  )
})
