import { describe, expect, it } from 'vitest'
import { content, loadTopicBody } from './loader'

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
})
