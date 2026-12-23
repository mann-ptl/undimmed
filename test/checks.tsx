// What the test pages share. browser.test.js reads the results.
import { StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'

const results: { name: string; error?: string }[] = []
export const check = async (name: string, run: () => Promise<void>) => {
  try {
    await run()
    results.push({ name })
  } catch (error) {
    results.push({ name, error: String(error) })
  }
}
export const equal = (actual: unknown, expected: unknown, what: string) => {
  if (actual !== expected) throw new Error(`${what}: expected ${expected}, got ${actual}`)
}
export const until = async (ready: () => unknown, what: string, seconds = 3) => {
  for (const end = performance.now() + seconds * 1000; performance.now() < end; ) {
    if (ready()) return
    await new Promise((done) => setTimeout(done, 30))
  }
  throw new Error(`never happened: ${what}`)
}
export const box = () => {
  const div = document.createElement('div')
  document.body.replaceChildren(div)
  return div
}
export const react = (node: ReactNode) => {
  const root = createRoot(box())
  const show = (next: ReactNode) => flushSync(() => root.render(<StrictMode>{next}</StrictMode>))
  show(node)
  return { show, root }
}
export const report = () => fetch('/results', { method: 'POST', body: JSON.stringify(results) })
