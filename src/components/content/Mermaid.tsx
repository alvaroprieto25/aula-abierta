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

const DARK_THEME_VARIABLES = {
  background: '#121212',
  primaryColor: '#1e1e1e',
  primaryTextColor: 'rgba(255, 255, 255, 0.87)',
  primaryBorderColor: '#3d3d3d',
  secondaryColor: '#262626',
  secondaryTextColor: 'rgba(255, 255, 255, 0.87)',
  secondaryBorderColor: '#3d3d3d',
  tertiaryColor: '#1a1a1a',
  tertiaryTextColor: 'rgba(255, 255, 255, 0.87)',
  tertiaryBorderColor: '#303030',
  mainBkg: '#1e1e1e',
  nodeBorder: '#3d3d3d',
  clusterBkg: '#181818',
  clusterBorder: '#303030',
  lineColor: '#737373',
  textColor: 'rgba(255, 255, 255, 0.87)',
  edgeLabelBackground: '#1a1a1a',
  titleColor: 'rgba(255, 255, 255, 0.87)',
  actorBkg: '#1e1e1e',
  actorBorder: '#3d3d3d',
  actorTextColor: 'rgba(255, 255, 255, 0.87)',
  actorLineColor: '#737373',
  signalColor: 'rgba(255, 255, 255, 0.75)',
  signalTextColor: 'rgba(255, 255, 255, 0.87)',
  labelBoxBkgColor: '#262626',
  labelBoxBorderColor: '#3d3d3d',
  labelTextColor: 'rgba(255, 255, 255, 0.87)',
  loopTextColor: 'rgba(255, 255, 255, 0.87)',
  noteBkgColor: '#262626',
  noteTextColor: 'rgba(255, 255, 255, 0.87)',
  noteBorderColor: '#3d3d3d',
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
          theme: theme === 'dark' ? 'base' : 'default',
          ...(theme === 'dark' ? { themeVariables: DARK_THEME_VARIABLES } : {}),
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
    <div className="not-prose mermaid-diagram my-6 flex min-h-24 items-center justify-center overflow-x-auto rounded-xl border border-slate-200 bg-white p-6 dark:border-line dark:bg-panel">
      {current?.svg ? (
        <div dangerouslySetInnerHTML={{ __html: current.svg }} />
      ) : (
        <span className="text-sm text-slate-500">Cargando diagrama…</span>
      )}
    </div>
  )
}
