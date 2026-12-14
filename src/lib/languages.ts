/**
 * Lenguajes que Shiki puede resaltar y alias habituales.
 *
 * Se mantienen en un módulo ligero para que el validador de contenido pueda
 * usarlos sin cargar el resaltador completo.
 */
export const SUPPORTED_LANGUAGES = [
  'bash',
  'css',
  'html',
  'ini',
  'java',
  'javascript',
  'json',
  'kotlin',
  'markdown',
  'properties',
  'python',
  'shellscript',
  'sql',
  'typescript',
  'xml',
  'yaml',
] as const

export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number]

const SUPPORTED = new Set<string>(SUPPORTED_LANGUAGES)

export const LANGUAGE_ALIASES: Record<string, string> = {
  conf: 'properties',
  htm: 'html',
  js: 'javascript',
  jsx: 'javascript',
  md: 'markdown',
  mysql: 'sql',
  postgres: 'sql',
  postgresql: 'sql',
  psql: 'sql',
  py: 'python',
  sh: 'bash',
  shell: 'bash',
  ts: 'typescript',
  tsx: 'typescript',
  yml: 'yaml',
}

/**
 * Lenguajes que no se resaltan a propósito: texto plano, salida de comandos y
 * diagramas Mermaid (que tienen su propio componente).
 */
export const UNHIGHLIGHTED_LANGUAGES = new Set(['', 'mermaid', 'none', 'plaintext', 'text', 'txt'])

export function normalizeCodeLanguage(language: string): SupportedLanguage | null {
  const normalized = language.trim().toLowerCase()
  if (UNHIGHLIGHTED_LANGUAGES.has(normalized)) return null

  const resolved = LANGUAGE_ALIASES[normalized] ?? normalized
  return SUPPORTED.has(resolved) ? (resolved as SupportedLanguage) : null
}
