import { describe, expect, it } from 'vitest'
import { buildContentIndex, getTopicNeighbours, type ContentFile } from './build'

const cycle = (subjects: string[]): ContentFile => ({
  path: '/content/ciclos/dam.json',
  data: {
    nombre: 'Desarrollo de Aplicaciones Multiplataforma',
    siglas: 'DAM',
    cursos: [{ numero: 1, asignaturas: subjects }],
  },
})

const subject = (slug: string): ContentFile => ({
  path: `/content/asignaturas/${slug}/asignatura.json`,
  data: { nombre: `Módulo ${slug}` },
})

const topic = (slug: string, fileName: string, data: Record<string, unknown> = {}): ContentFile => ({
  path: `/content/asignaturas/${slug}/temas/${fileName}`,
  data,
})

describe('buildContentIndex', () => {
  it('ordena los temas por prefijo numérico y limpia el slug', () => {
    const index = buildContentIndex({
      cycles: [cycle(['programacion'])],
      subjects: [subject('programacion')],
      topics: [
        topic('programacion', '02-variables.md', { title: 'Variables' }),
        topic('programacion', '01-introduccion.md', { title: 'Introducción' }),
      ],
    })

    const topics = index.cycles[0]?.courses[0]?.subjects[0]?.topics
    expect(topics?.map((item) => item.slug)).toEqual(['introduccion', 'variables'])
    expect(topics?.[0]?.title).toBe('Introducción')
  })

  it('oculta los borradores salvo que se pidan expresamente', () => {
    const input = {
      cycles: [cycle(['programacion'])],
      subjects: [subject('programacion')],
      topics: [
        topic('programacion', '01-visible.md', { title: 'Visible' }),
        topic('programacion', '02-oculto.md', { title: 'Oculto', draft: true }),
      ],
    }

    const published = buildContentIndex(input)
    const withDrafts = buildContentIndex(input, { includeDrafts: true })

    expect(published.cycles[0]?.courses[0]?.subjects[0]?.topics).toHaveLength(1)
    expect(withDrafts.cycles[0]?.courses[0]?.subjects[0]?.topics).toHaveLength(2)
  })

  it('falla si un ciclo referencia una asignatura inexistente', () => {
    expect(() =>
      buildContentIndex({
        cycles: [cycle(['programacion'])],
        subjects: [],
        topics: [],
      }),
    ).toThrow(/no existe/)
  })

  it('falla si dos temas comparten identificador', () => {
    expect(() =>
      buildContentIndex({
        cycles: [cycle(['programacion'])],
        subjects: [subject('programacion')],
        topics: [
          topic('programacion', '01-ficheros.md', { title: 'Ficheros' }),
          topic('programacion', 'ficheros.md', { title: 'Ficheros 2' }),
        ],
      }),
    ).toThrow(/duplicado/)
  })

  it('calcula los temas anterior y siguiente', () => {
    const index = buildContentIndex({
      cycles: [cycle(['programacion'])],
      subjects: [subject('programacion')],
      topics: [
        topic('programacion', '01-a.md', { title: 'A' }),
        topic('programacion', '02-b.md', { title: 'B' }),
        topic('programacion', '03-c.md', { title: 'C' }),
      ],
    })

    const subjectData = index.cycles[0]?.courses[0]?.subjects[0]
    expect(subjectData).toBeDefined()
    if (!subjectData) return

    expect(getTopicNeighbours(subjectData, 'b')).toMatchObject({
      previous: { slug: 'a' },
      next: { slug: 'c' },
    })
  })
})
