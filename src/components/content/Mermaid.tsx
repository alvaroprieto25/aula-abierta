import { useEffect, useId, useState } from 'react'

interface MermaidProps {
  code: string
}

interface MermaidResult {
  code: string
  svg?: string
  error?: string
}

export function Mermaid({ code }: MermaidProps) {
  const reactId = useId()
  const [result, setResult] = useState<MermaidResult | null>(null)

  useEffect(() => {
    let cancelled = false
    const id = `mermaid-${reactId.replace(/[^a-zA-Z0-9]/g, '')}`

    import('mermaid')
      .then(async ({ default: mermaid }) => {
        const dark = document.documentElement.classList.contains('dark')
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: dark ? 'dark' : 'default',
          fontFamily: 'inherit',
        })
        const rendered = await mermaid.render(id, code)
        if (!cancelled) setResult({ code, svg: rendered.svg })
      })
      .catch((reason: unknown) => {
        if (!cancelled) {
          setResult({
            code,
            error: reason instanceof Error ? reason.message : 'No se pudo dibujar el diagrama.',
          })
        }
      })

    return () => {
      cancelled = true
    }
  }, [code, reactId])

  const current = result?.code === code ? result : null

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
