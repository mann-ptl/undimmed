import { createContext, use } from 'react'
import type { Entry } from '../lib/catalog'

/** The page's pause button. */
export const Motion = createContext({ paused: false })

/** A catalogue shader that obeys the page's pause button. */
export function Shader({ of, ...props }: { of: Entry; [prop: string]: unknown }) {
  const { paused } = use(Motion)
  return <of.Component paused={paused} {...props} />
}
