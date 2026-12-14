import { readdir, readFile } from 'node:fs/promises'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import matter from 'gray-matter'
import { buildContentIndex, type ContentFile } from '../src/features/content/build'
import { DIRECTIVE_NAMES } from '../src/features/markdown/directives'
import { normalizeCodeLanguage, UNHIGHLIGHTED_LANGUAGES } from '../src/lib/languages'

const contentDir = fileURLToPath(new URL('../content', import.meta.url))
const problems: string[] = []
const warnings: string[] = []

function toVirtualPath(absolute: string): string {
  return `/content/${relative(contentDir, absolute).split(sep).join('/')}`
}

async function listFiles(dir: string, predicate: (name: string) => boolean): Promise<string[]> {
  let entries
  try {
    entries = await readdir(dir, { withFileTypes: true })
  } catch {
    return []
  }
  return entries
    .filter((entry) => entry.isFile() && predicate(entry.name))
    .map((entry) => join(dir, entry.name))
    .sort()
}

async function listDirs(dir: string): Promise<string[]> {
  let entries
  try {
    entries = await readdir(dir, { withFileTypes: true })
  } catch {
    return []
  }
  return entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => join(dir, entry.name))
    .sort()
}

function checkDirectives(source: string, file: string) {
  const lines = source.split(/\r?\n/)
  const stack: { name: string; length: number; line: number }[] = []
  let fence: string | null = null

  lines.forEach((line, index) => {
    const lineNumber = index + 1
    const fenceMatch = /^\s*(```|~~~)\s*([^\s`]*)/.exec(line)
    if (fenceMatch) {
      const marker = fenceMatch[1]
      if (!fence) {
        fence = marker ?? null
        const language = (fenceMatch[2] ?? '').trim().toLowerCase()
        if (
          language &&
          !UNHIGHLIGHTED_LANGUAGES.has(language) &&
          !normalizeCodeLanguage(language)
        ) {
          warnings.push(
            `${file}:${lineNumber} lenguaje de código no soportado "${language}"; ` +
              'se mostrará sin resaltar.',
          )
        }
      } else if (marker === fence) {
        fence = null
      }
      return
    }
    if (fence) return

    const opening = /^(:{3,})([a-zA-Z][\w-]*)(\{.*\})?\s*$/.exec(line)
    if (opening) {
      const marker = opening[1] ?? ':::'
      const name = opening[2] ?? ''
      if (!(DIRECTIVE_NAMES as readonly string[]).includes(name)) {
        problems.push(`${file}:${lineNumber} directiva desconocida ":::${name}"`)
      }
      const parent = stack[stack.length - 1]
      if (parent && marker.length >= parent.length) {
        problems.push(
          `${file}:${lineNumber} la directiva "${name}" está anidada dentro de "${parent.name}" ` +
            `(línea ${parent.line}) con una longitud de cierre igual o mayor. ` +
            'Usa más dos puntos en el contenedor exterior, por ejemplo "::::ejercicio".',
        )
      }
      stack.push({ name, length: marker.length, line: lineNumber })
      return
    }

    const closing = /^(:{3,})\s*$/.exec(line)
    if (closing) {
      const marker = closing[1] ?? ':::'
      const current = stack.pop()
      if (!current) {
        problems.push(`${file}:${lineNumber} cierre de directiva sin apertura previa`)
      } else if (current.length !== marker.length) {
        problems.push(
          `${file}:${lineNumber} el cierre tiene ${marker.length} dos puntos, ` +
            `pero "${current.name}" se abrió con ${current.length} (línea ${current.line}).`,
        )
      }
    }
  })

  if (fence) warnings.push(`${file}: hay un bloque de código sin cerrar.`)
  for (const open of stack) {
    problems.push(`${file}:${open.line} la directiva "${open.name}" no se ha cerrado.`)
  }
}

function checkExerciseIds(source: string, file: string) {
  const seen = new Map<string, number>()

  source.split(/\r?\n/).forEach((line, index) => {
    const match = /^:{3,}ejercicio\{([^}]*)\}/.exec(line)
    if (!match) return

    const id = /#([\w-]+)/.exec(match[1] ?? '')?.[1]
    if (!id) return

    const lineNumber = index + 1
    const previous = seen.get(id)
    if (previous) {
      problems.push(
        `${file}:${lineNumber} ID de ejercicio duplicado "${id}" ` +
          `(ya usado en la línea ${previous}).`,
      )
    } else {
      seen.set(id, lineNumber)
    }
  })
}

async function main() {
  const cycles: ContentFile[] = []
  const subjects: ContentFile[] = []
  const topics: ContentFile[] = []
  const referencedSubjects = new Set<string>()

  const cycleFiles = await listFiles(join(contentDir, 'ciclos'), (name) => name.endsWith('.json'))
  for (const file of cycleFiles) {
    const data: unknown = JSON.parse(await readFile(file, 'utf8'))
    cycles.push({ path: toVirtualPath(file), data })

    const cycleData = data as { cursos?: { asignaturas?: string[] }[] }
    for (const course of cycleData.cursos ?? []) {
      for (const slug of course.asignaturas ?? []) referencedSubjects.add(slug)
    }
  }

  const subjectDirs = await listDirs(join(contentDir, 'asignaturas'))
  for (const dir of subjectDirs) {
    const metadataPath = join(dir, 'asignatura.json')
    try {
      const data: unknown = JSON.parse(await readFile(metadataPath, 'utf8'))
      subjects.push({ path: toVirtualPath(metadataPath), data })
    } catch {
      problems.push(
        `Falta content/asignaturas/${relative(join(contentDir, 'asignaturas'), dir).split(sep).join('/')}/asignatura.json`,
      )
    }

    const topicFiles = await listFiles(join(dir, 'temas'), (name) => name.endsWith('.md'))
    for (const file of topicFiles) {
      const raw = await readFile(file, 'utf8')
      const parsed = matter(raw)
      const virtualPath = toVirtualPath(file)
      topics.push({ path: virtualPath, data: parsed.data })
      if (!parsed.content.trim()) problems.push(`${virtualPath}: el tema no tiene cuerpo.`)
      checkDirectives(parsed.content, virtualPath)
      checkExerciseIds(parsed.content, virtualPath)
    }

    const slug = relative(join(contentDir, 'asignaturas'), dir).split(sep).join('/')
    if (!referencedSubjects.has(slug)) {
      warnings.push(
        `La asignatura "${slug}" no está referenciada por ningún ciclo y no aparecerá en la web.`,
      )
    }
  }

  try {
    const index = buildContentIndex({ cycles, subjects, topics }, { includeDrafts: true })
    const topicCount = topics.length
    console.log(
      `✓ Contenido validado: ${index.cycles.length} ciclos, ${index.subjects.length} asignaturas, ${topicCount} temas.`,
    )
  } catch (error) {
    problems.push(error instanceof Error ? error.message : String(error))
  }

  for (const warning of warnings) console.warn(`⚠ ${warning}`)
  if (problems.length > 0) {
    console.error('\n✗ Se han encontrado problemas:\n')
    for (const problem of problems) console.error(`  - ${problem}`)
    process.exit(1)
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
