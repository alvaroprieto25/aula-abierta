import { useEffect, useState } from 'react'

export interface Heading {
  id: string
  text: string
  level: number
}

interface TableOfContentsProps {
  headings: Heading[]
  showTitle?: boolean
}

export function TableOfContents({ headings, showTitle = true }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string | null>(headings[0]?.id ?? null)

  useEffect(() => {
    if (headings.length === 0) return

    const elements = headings
      .map((heading) => document.getElementById(heading.id))
      .filter((element): element is HTMLElement => element !== null)

    if (elements.length === 0) return
    // En navegadores antiguos o entornos de prueba puede no existir. El índice
    // sigue siendo navegable; simplemente no resalta la sección visible.
    if (typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        const first = visible[0]
        if (first) setActiveId(first.target.id)
      },
      { rootMargin: '-88px 0px -65% 0px', threshold: 0 },
    )

    for (const element of elements) observer.observe(element)
    return () => observer.disconnect()
  }, [headings])

  if (headings.length === 0) return null

  const currentId = headings.some((heading) => heading.id === activeId)
    ? activeId
    : (headings[0]?.id ?? null)

  return (
    <nav aria-label="En esta página" className="text-sm">
      {showTitle ? (
        <p className="mb-3 text-[0.7rem] font-bold tracking-widest text-slate-500 uppercase dark:text-slate-400">
          En esta página
        </p>
      ) : null}
      <ul className="space-y-1.5 border-l border-slate-200 dark:border-slate-800">
        {headings.map((heading) => {
          const active = heading.id === currentId
          return (
            <li key={heading.id}>
              <a
                href={`#${heading.id}`}
                aria-current={active ? 'location' : undefined}
                className={`-ml-px block border-l py-0.5 leading-snug transition ${
                  heading.level === 3 ? 'pl-7' : 'pl-4'
                } ${
                  active
                    ? 'border-brand-500 font-medium text-brand-700 dark:text-brand-300'
                    : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {heading.text}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
