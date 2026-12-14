import { useEffect, useId, useState } from 'react'

type Theme = 'dark' | 'light'

interface MermaidProps {
  code: string
}

interface MermaidResult {
  key: string
  svg?: string
  error?: string
}

function currentTheme(): Theme {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

export function Mermaid({ code }: MermaidProps) {
  const reactId = useId()
  const [theme, setTheme] = useState<Theme>(currentTheme)
  const [result, setResult] = useState<MermaidResult | null>(null)

  // El conmutador cambia la clase del elemento <html>; observamos ese cambio
  // para volver a dibujar los diagramas con el tema correcto.
  useEffect(() => {
    const observer = new MutationObserver(() => setTheme(currentTheme()))
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    })
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    let cancelled = false
    const key = `${theme}:${code}`
    const id = `mermaid-${reactId.replace(/[^a-zA-Z0-9]/g, '')}-${theme}`

    import('mermaid')
      .then(async ({ default: mermaid }) => {
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: theme === 'dark' ? 'dark' : 'default',
          fontFamily: 'inherit',
        })
        const rendered = await mermaid.render(id, code)
        if (!cancelled) setResult({ key, svg: rendered.svg })
      })
      .catch((reason: unknown) => {
        if (!cancelled) {
          setResult({
            key,
            error: reason instanceof Error ? reason.message : 'No se pudo dibujar el diagrama.',
          })
        }
      })

    return () => {
      cancelled = true
    }
  }, [code, reactId, theme])

  const key = `${theme}:${code}`
  const current = result?.key === key ? result : null

  if (current?.error) {
    return (
      <div className="not-prose my-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200">
        <p className="font-medium">El diagrama Mermaid no es válido.</p>
        <pre className="mt-2 overflow-x-auto text-xs">
          <code>{code}</code>
        </pre>
        <p className="mt-2 text-xs opacity-80">{current.error}</p>
      </div>
    )
  }

  return (
    <div className="not-prose mermaid-diagram my-6 flex min-h-24 items-center justify-center overflow-x-auto rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
      {current?.svg ? (
        <div dangerouslySetInnerHTML={{ __html: current.svg }} />
      ) : (
        <span className="text-sm text-slate-500">Cargando diagrama…</span>
      )}
    </div>
  )
}
