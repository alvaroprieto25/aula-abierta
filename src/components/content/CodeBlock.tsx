import { Check, Copy } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { highlightCode, normalizeLanguage } from '@/lib/highlight'

interface CodeBlockProps {
  code: string
  language: string
}

type CopyState = 'idle' | 'copied' | 'error'

interface HighlightResult {
  key: string
  html: string | null
  failed: boolean
}

export function CodeBlock({ code, language }: CodeBlockProps) {
  const [result, setResult] = useState<HighlightResult | null>(null)
  const [copyState, setCopyState] = useState<CopyState>('idle')
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null)
  const requestKey = `${language}\u0000${code}`
  // Un lenguaje desconocido (por ejemplo `text`) se muestra en texto plano; no
  // es un error de resaltado y no debe mostrar el aviso.
  const supported = normalizeLanguage(language) !== null

  useEffect(() => {
    let cancelled = false

    highlightCode(code, language)
      .then((html) => {
        if (!cancelled) setResult({ key: requestKey, html, failed: supported && html === null })
      })
      .catch(() => {
        if (!cancelled) setResult({ key: requestKey, html: null, failed: supported })
      })

    return () => {
      cancelled = true
    }
  }, [code, language, requestKey, supported])

  useEffect(() => {
    return () => {
      if (timeout.current) clearTimeout(timeout.current)
    }
  }, [])

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopyState('copied')
    } catch {
      setCopyState('error')
    }
    if (timeout.current) clearTimeout(timeout.current)
    timeout.current = setTimeout(() => setCopyState('idle'), 2000)
  }

  const current = result?.key === requestKey ? result : null
  const html = current?.html ?? null
  const failed = current?.failed ?? false
  const label = normalizeLanguage(language) ?? language

  return (
    <div className="not-prose group my-6 overflow-hidden rounded-xl border border-neutral-700 bg-[#181818] shadow-sm">
      <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-2">
        <span className="font-mono text-[0.7rem] tracking-widest text-neutral-400 uppercase">
          {label}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-neutral-400 transition hover:bg-white/10 hover:text-white"
          aria-label="Copiar código"
        >
          {copyState === 'copied' ? (
            <>
              <Check className="size-3.5" aria-hidden />
              Copiado
            </>
          ) : (
            <>
              <Copy className="size-3.5" aria-hidden />
              {copyState === 'error' ? 'Error al copiar' : 'Copiar'}
            </>
          )}
        </button>
      </div>

      {html ? (
        <div
          className="code-highlight overflow-x-auto p-4"
          // Shiki genera HTML escapado a partir del código fuente.
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        <pre className="code-highlight overflow-x-auto p-4 text-sm leading-relaxed text-neutral-200">
          <code>{code}</code>
        </pre>
      )}

      {failed ? (
        <p className="border-t border-white/10 px-4 py-2 text-xs text-neutral-500">
          No se pudo resaltar el código de este bloque.
        </p>
      ) : null}
    </div>
  )
}
