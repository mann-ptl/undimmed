import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { fit, fits, type Fit } from '../lib/fit'

/** One word, always exactly as wide as its container. */
export function Billboard({ children, as: Tag = 'span' }: { children: string; as?: 'span' | 'h1' }) {
  const probe = useRef<HTMLSpanElement>(null)
  const [measured, setMeasured] = useState<Record<string, Fit>>({})
  const fitted = fits[children] ?? measured[children]
  // Only a word that is missing from fits.json gets measured here.
  useLayoutEffect(() => {
    if (fitted) return
    let live = true
    document.fonts.load('800 200px "Archivo Variable"').then(() => {
      if (live && probe.current) setMeasured({ [children]: fit(probe.current) })
    })
    return () => void (live = false)
  }, [children])
  return (
    <Tag className="billboard" translate="no" style={fitted && ({ '--stretch': `${fitted.stretch}%`, '--em': fitted.em } as CSSProperties)}>
      <span key={children} className="billboard-word" data-ready={!!fitted}>{children}</span>
      {!fitted && <span ref={probe} className="billboard-probe" aria-hidden="true">{children}</span>}
    </Tag>
  )
}
