import { Children, isValidElement, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import ReactMarkdown, { type Components, type ExtraProps } from 'react-markdown'
import { Link } from 'react-router'
import rehypeKatex from 'rehype-katex'
import rehypeSlug from 'rehype-slug'
import remarkDirective from 'remark-directive'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import { Callout, type CalloutVariant } from '@/components/content/Callout'
import { CodeBlock } from '@/components/content/CodeBlock'
import { Exercise } from '@/components/content/Exercise'
import { Mermaid } from '@/components/content/Mermaid'
import { Solution } from '@/components/content/Solution'
import { remarkDirectiveBlocks } from '@/features/markdown/directives'

type Node = ExtraProps['node']

// Archivos servidos desde `public/`: se enlazan como recursos, no como rutas
// internas de la aplicación.
const STATIC_FILE =
  /\.(?:pdf|zip|7z|rar|png|jpe?g|gif|svg|webp|avif|csv|xlsx?|docx?|pptx?|txt|json|xml|java|sql|mp4|webm|mp3)$/i

function isStaticFile(url: string): boolean {
  return STATIC_FILE.test(url.split(/[?#]/, 1)[0] ?? url)
}

function assetUrl(url: string): string {
  if (!url.startsWith('/') || url.startsWith('//')) return url
  return `${import.meta.env.BASE_URL.replace(/\/$/, '')}${url}`
}

function readProperty(node: Node, name: string): string | undefined {
  const value: unknown = node?.properties?.[name]
  return typeof value === 'string' && value.length > 0 ? value : undefined
}

function DirectiveBlock({
  node,
  children,
  ...rest
}: ComponentPropsWithoutRef<'div'> & ExtraProps) {
  const directive = readProperty(node, 'data-directive')
  const id = readProperty(node, 'data-id')
  const title = readProperty(node, 'data-title')

  switch (directive) {
    case 'ejercicio':
      return (
        <Exercise id={id} title={title}>
          {children}
        </Exercise>
      )
    case 'solucion':
      return <Solution>{children}</Solution>
    case 'nota':
    case 'aviso':
    case 'peligro':
      return (
        <Callout variant={directive as CalloutVariant} title={title}>
          {children}
        </Callout>
      )
    default:
      return <div {...rest}>{children}</div>
  }
}

function CodePre({ children }: ComponentPropsWithoutRef<'pre'> & ExtraProps) {
  const child = Children.toArray(children)[0]

  if (isValidElement<{ className?: string; children?: ReactNode }>(child)) {
    const className = typeof child.props.className === 'string' ? child.props.className : ''
    const language = /language-([\w-]+)/.exec(className)?.[1]

    if (language) {
      const code = String(child.props.children ?? '').replace(/\n$/, '')
      if (language === 'mermaid') return <Mermaid code={code} />
      return <CodeBlock code={code} language={language} />
    }
  }

  return <pre>{children}</pre>
}

function MarkdownLink({
  node: _node,
  href,
  children,
  ...rest
}: ComponentPropsWithoutRef<'a'> & ExtraProps) {
  if (href?.startsWith('/') && !isStaticFile(href)) {
    return <Link to={href}>{children}</Link>
  }

  const external = href?.startsWith('http://') || href?.startsWith('https://')

  return (
    <a
      href={href ? assetUrl(href) : href}
      {...rest}
      {...(external ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
    >
      {children}
    </a>
  )
}

function MarkdownImage({
  node: _node,
  src,
  alt,
  ...rest
}: ComponentPropsWithoutRef<'img'> & ExtraProps) {
  return <img src={typeof src === 'string' ? assetUrl(src) : src} alt={alt ?? ''} loading="lazy" {...rest} />
}

const components: Components = {
  div: DirectiveBlock,
  pre: CodePre,
  a: MarkdownLink,
  img: MarkdownImage,
}

interface MarkdownProps {
  source: string
  className?: string
}

export function Markdown({ source, className }: MarkdownProps) {
  return (
    <div className={className}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkDirective, remarkDirectiveBlocks, remarkMath]}
        rehypePlugins={[rehypeSlug, rehypeKatex]}
        components={components}
      >
        {source}
      </ReactMarkdown>
    </div>
  )
}
