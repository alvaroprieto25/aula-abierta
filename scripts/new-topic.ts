import { access, mkdir, readdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const contentDir = fileURLToPath(new URL('../content', import.meta.url))
const subjectsDir = join(contentDir, 'asignaturas')

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

async function exists(path: string): Promise<boolean> {
  try {
    await access(path)
    return true
  } catch {
    return false
  }
}

async function listSubjects(): Promise<string[]> {
  if (!(await exists(subjectsDir))) return []
  const entries = await readdir(subjectsDir, { withFileTypes: true })
  return entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort()
}

async function nextOrder(topicsDir: string): Promise<number> {
  if (!(await exists(topicsDir))) return 1

  const files = await readdir(topicsDir)
  const numbers = files
    .map((file) => /^(\d+)-/.exec(file)?.[1])
    .filter((value): value is string => Boolean(value))
    .map(Number)

  return numbers.length > 0 ? Math.max(...numbers) + 1 : 1
}

async function main() {
  const [subjectArg, ...titleParts] = process.argv.slice(2)
  const title = titleParts.join(' ').trim()

  if (!subjectArg || !title) {
    const subjects = await listSubjects()
    console.error('Uso: npm run content:new -- <asignatura> "Título del tema"')
    console.error(`Asignaturas disponibles: ${subjects.join(', ') || '(ninguna)'}`)
    process.exit(1)
  }

  const subjects = await listSubjects()
  if (!subjects.includes(subjectArg)) {
    console.error(`La asignatura "${subjectArg}" no existe.`)
    console.error(`Asignaturas disponibles: ${subjects.join(', ') || '(ninguna)'}`)
    process.exit(1)
  }

  const topicsDir = join(subjectsDir, subjectArg, 'temas')
  await mkdir(topicsDir, { recursive: true })

  const order = await nextOrder(topicsDir)
  const slug = slugify(title)
  if (!slug) {
    console.error('El título no genera un identificador válido.')
    process.exit(1)
  }

  const prefix = String(order).padStart(2, '0')
  const fileName = `${prefix}-${slug}.md`
  const filePath = join(topicsDir, fileName)

  if (await exists(filePath)) {
    console.error(`Ya existe el archivo ${filePath}`)
    process.exit(1)
  }

  const template = `---
title: ${JSON.stringify(title)}
description: "Resumen breve del tema."
duracion: "2 h"
tags: []
---

## Objetivos

- 

## Desarrollo

Escribe aquí el contenido del tema.

:::nota{title="Recuerda"}
Las directivas disponibles son \`nota\`, \`aviso\` y \`peligro\`.
:::

::::ejercicio{#ej-1 title="Título del ejercicio"}
Enunciado del ejercicio.

:::solucion
Explica aquí la solución.
:::
::::

## Resumen

- 
`

  await writeFile(filePath, template, 'utf8')
  console.log(`✓ Creado content/asignaturas/${subjectArg}/temas/${fileName}`)
  console.log('  Edita el archivo y recarga la web: aparecerá automáticamente en el temario.')
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
