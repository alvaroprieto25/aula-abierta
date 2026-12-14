import { createHighlighterCore, type HighlighterCore } from 'shiki/core'
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript'
import { normalizeCodeLanguage, type SupportedLanguage } from './languages'

const THEME = 'github-dark-default'

type LanguagePayload = Parameters<HighlighterCore['loadLanguage']>[0]

const LANGUAGES: Record<SupportedLanguage, () => Promise<{ default: unknown }>> = {
  bash: () => import('@shikijs/langs/bash'),
  css: () => import('@shikijs/langs/css'),
  html: () => import('@shikijs/langs/html'),
  ini: () => import('@shikijs/langs/ini'),
  java: () => import('@shikijs/langs/java'),
  javascript: () => import('@shikijs/langs/javascript'),
  json: () => import('@shikijs/langs/json'),
  kotlin: () => import('@shikijs/langs/kotlin'),
  markdown: () => import('@shikijs/langs/markdown'),
  properties: () => import('@shikijs/langs/properties'),
  python: () => import('@shikijs/langs/python'),
  shellscript: () => import('@shikijs/langs/shellscript'),
  sql: () => import('@shikijs/langs/sql'),
  typescript: () => import('@shikijs/langs/typescript'),
  xml: () => import('@shikijs/langs/xml'),
  yaml: () => import('@shikijs/langs/yaml'),
}

const cache = new Map<string, string>()
const loadedLanguages = new Set<string>()

let highlighterPromise: Promise<HighlighterCore> | null = null

function getHighlighter(): Promise<HighlighterCore> {
  highlighterPromise ??= createHighlighterCore({
    themes: [import('@shikijs/themes/github-dark-default')],
    langs: [],
    engine: createJavaScriptRegexEngine(),
  })
  return highlighterPromise
}

export const normalizeLanguage = normalizeCodeLanguage

export async function highlightCode(code: string, language: string): Promise<string | null> {
  const lang = normalizeLanguage(language)
  if (!lang) return null

  const key = `${lang}:${code}`
  const cached = cache.get(key)
  if (cached) return cached

  const highlighter = await getHighlighter()

  if (!loadedLanguages.has(lang)) {
    const loader = LANGUAGES[lang]
    if (!loader) return null
    const module = await loader()
    await highlighter.loadLanguage(module.default as LanguagePayload)
    loadedLanguages.add(lang)
  }

  const html = highlighter.codeToHtml(code, { lang, theme: THEME })
  cache.set(key, html)
  return html
}
