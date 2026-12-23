import { useEffect, useRef, useState } from 'react'
import { Scrollbar } from './Scrollbar'

export function CopyButton({ text, children, className }: { text: string; children: string; className?: string }) {
  const [state, setState] = useState<'done' | 'failed'>()
  useEffect(() => {
    if (!state) return
    const timer = setTimeout(() => setState(undefined), 1800)
    return () => clearTimeout(timer)
  }, [state])
  return (
    <button type="button" className={`copy ${className ?? ''}`} data-label={children}
      // Browsers only offer the clipboard on https and localhost.
      onClick={() => (navigator.clipboard?.writeText(text) ?? Promise.reject()).then(() => setState('done'), () => setState('failed'))}>
      <span aria-live="polite">{state === 'done' ? 'Copied' : state === 'failed' ? 'Copy blocked' : children}</span>
    </button>
  )
}

/** Sets comments back. That is all the highlighting these short snippets need, and it works in any language here. */
const comments = (code: string) =>
  code.split(/((?:^|[ \t])\/\/ .*$)/m).map((part, i) => (i % 2 ? <span key={i} className="comment">{part}</span> : part))

export function Code({ label, children, copy = true }: { label: string; children: string; copy?: boolean }) {
  const pre = useRef<HTMLPreElement>(null)
  return (
    <figure className="code">
      <figcaption>
        {label}
        {copy && <CopyButton text={children}>Copy</CopyButton>}
      </figcaption>
      <div className="pane">
        <pre ref={pre} tabIndex={0} translate="no"><code>{comments(children)}</code></pre>
        <Scrollbar of={pre} />
        <Scrollbar of={pre} axis="x" />
      </div>
    </figure>
  )
}
