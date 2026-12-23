// Runs the library in a real page. browser.test.js reads the results.
import { StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { Haze } from 'undimmed'
import { attach } from '../src/undimmed/dom'
import { pack } from '../src/undimmed/attach'
import '../src/undimmed/element'
import wash from '../src/undimmed/shaders/wash'

// The library makes one WebGL context for the page. Keep hold of it, to take it away later.
let gl: WebGLRenderingContext | null = null
const original = HTMLCanvasElement.prototype.getContext
HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...args: unknown[]) {
  const context = (original as Function).apply(this, args)
  if (args[0] === 'webgl') gl = context
  return context
} as typeof original

const results: { name: string; error?: string }[] = []
const check = async (name: string, run: () => Promise<void>) => {
  try {
    await run()
    results.push({ name })
  } catch (error) {
    results.push({ name, error: String(error) })
  }
}
const equal = (actual: unknown, expected: unknown, what: string) => {
  if (actual !== expected) throw new Error(`${what}: expected ${expected}, got ${actual}`)
}
const until = async (ready: () => unknown, what: string, seconds = 3) => {
  for (const end = performance.now() + seconds * 1000; performance.now() < end; ) {
    if (ready()) return
    await new Promise((done) => setTimeout(done, 30))
  }
  throw new Error(`never happened: ${what}`)
}
const box = () => {
  const div = document.createElement('div')
  document.body.replaceChildren(div)
  return div
}
const react = (node: ReactNode) => {
  const root = createRoot(box())
  const show = (next: ReactNode) => flushSync(() => root.render(<StrictMode>{next}</StrictMode>))
  show(node)
  return { show, root }
}
const canvases = (inside: ParentNode = document) => inside.querySelectorAll('canvas').length
const size = { height: 100 }

await check('React: changing text keeps the shader', async () => {
  const { show } = react(<Haze style={size}>Before</Haze>)
  await until(() => canvases() === 1, 'a canvas')
  show(<Haze style={size}>After</Haze>)
  equal(document.body.textContent, 'After', 'text')
  equal(canvases(), 1, 'canvases')
})

await check('React: ref receives the element, and unmounting cleans up', async () => {
  const ref = { current: null as HTMLDivElement | null }
  const { root } = react(<Haze id="mine" ref={ref} style={size} />)
  equal(ref.current?.id, 'mine', 'ref')
  await until(() => canvases() === 1, 'a canvas')
  root.unmount()
  equal(ref.current, null, 'ref after unmount')
  equal(canvases(), 0, 'canvases')
})

await check('React: the user’s styles win', async () => {
  react(<Haze id="mine" style={{ ...size, overflow: 'visible', backgroundColor: 'rgb(255, 0, 0)' }} />)
  await until(() => canvases() === 1, 'a canvas')
  const style = getComputedStyle(document.getElementById('mine')!)
  equal(style.overflow, 'visible', 'overflow')
  equal(style.backgroundColor, 'rgb(255, 0, 0)', 'background')
})

await check('every hex form draws the same color, and anything else falls back', async () => {
  const draw = async (color: string) => {
    const host = box()
    host.style.height = '100px'
    const it = attach(host, wash, { paused: true, renderer: 'cpu', colors: Array(4).fill(color) })
    const canvas = host.querySelector('canvas')!
    await until(() => it.stats()?.width, 'a first frame')
    const pixel = [...canvas.getContext('2d')!.getImageData(5, 5, 1, 1).data].join()
    it.remove()
    return pixel
  }
  const expected = await draw('#220000')
  equal(expected, '34,0,0,255', '#220000')
  for (const color of ['#200', '#200f', '#220000ff', '220000']) equal(await draw(color), expected, color)
  const warn = console.warn
  let warnings = 0
  console.warn = () => warnings++
  const fallback = await draw('red')
  console.warn = warn
  if (fallback === '0,0,0,255') throw new Error('an unknown color turned black')
  equal(warnings, 4, 'warnings, one for each color')
})

await check('element: text, swaps and removal', async () => {
  const parent = box()
  parent.innerHTML = '<undimmed-hero shader="haze" style="height: 100px">Before</undimmed-hero>'
  const el = parent.firstElementChild as HTMLElement
  const count = () => canvases(el.shadowRoot ?? el)
  await until(() => count() === 1, 'a canvas')
  el.textContent = 'After' // what Vue does
  equal(count(), 1, 'canvases after a text change')
  const ground = el.style.backgroundColor
  for (const name of ['silk', 'haze', 'wash']) el.setAttribute('shader', name)
  await until(() => el.style.backgroundColor && el.style.backgroundColor !== ground, 'the new background')
  equal(count(), 1, 'canvases after swapping')
  el.remove()
  equal(count(), 0, 'canvases after removal')
  parent.append(el)
  await until(() => count() === 1, 'a canvas after coming back')
})

await check('JavaScript draws a bigger picture in background threads', async () => {
  const host = box()
  host.style.height = '600px'
  const it = attach(host, wash, { renderer: 'cpu' })
  await until(() => it.stats()!.width * it.stats()!.height > 40000, 'more than 40000 pixels', 5)
  const canvas = host.querySelector('canvas')!
  // One color for each band and the last row: nothing is left empty.
  const { data } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height)
  equal(data.some((value, i) => i % 4 === 3 && value !== 255), false, 'empty pixels')
  it.remove()
})

await check('a still picture gets sharper too', async () => {
  const host = box()
  host.style.height = '600px'
  const it = attach(host, wash, { renderer: 'cpu', paused: true })
  await until(() => it.stats()!.width * it.stats()!.height > 100000, 'more than 100000 pixels', 5)
  it.remove()
})

/** Mounts a shader on a graphics card that is too slow for it, and waits for WebGL to start. */
const onSlowCard = async (change: object = {}) => {
  // A second copy of the engine, which takes the browser's software WebGL for a real card.
  const get = HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string) {
    const context = (original as Function).call(this, type)
    if (type === 'webgl') context.getParameter = () => 'Old card'
    return context
  } as typeof get
  const { mount } = (await import(/* @vite-ignore */ `${'../src/undimmed/engine.ts'}?slow`)) as typeof import('../src/undimmed/engine')
  const canvas = document.createElement('canvas')
  canvas.style.cssText = 'display:block;width:1000px;height:500px'
  box().append(canvas)
  // Extra work for the card only, so that it is the slow one on every computer.
  const main = 'void main() {'
  const glsl = wash.program.glsl.replace(main, `${main} float n = 0.; for (int i = 0; i < 300; i++) n += sin(gl_FragCoord.x * float(i)); if (n > 1e9) discard;`)
  const it = mount(canvas, { ...wash.program, glsl, ...change }, { scale: 1, stretch: 1, boost: 1, step: 3 }, { params: pack(wash), speed: 1, paused: false, interactive: false, renderer: 'auto' })!
  await until(() => it.stats().renderer === 'webgl', 'WebGL first')
  HTMLCanvasElement.prototype.getContext = get
  return { it, size: () => it.stats().width * it.stats().height }
}

await check('a graphics card slower than JavaScript hands over', async () => {
  const { it, size } = await onSlowCard()
  let onCard = 0
  await until(() => {
    if (it.stats().renderer === 'cpu') return true
    onCard = size()
  }, 'moving to JavaScript', 12)
  // No small first frame on the way over. Sizes are rounded, so a little under half is fine.
  if (size() < onCard * 0.45) throw new Error(`the picture went from ${onCard} pixels to ${size()}`)
  it.unmount()
})

await check('going to another page keeps the background threads', async () => {
  const Real = window.Worker
  let started = 0
  window.Worker = class extends Real { constructor(url: string | URL) { super(url); started++ } }
  // An engine of its own, where nothing from the checks above is still mounted.
  const { mount } = (await import(/* @vite-ignore */ `${'../src/undimmed/engine.ts'}?pages`)) as typeof import('../src/undimmed/engine')
  const visit = async () => {
    const canvas = document.createElement('canvas')
    canvas.style.cssText = 'display:block;width:1000px;height:500px'
    box().append(canvas)
    const it = mount(canvas, wash.program, { scale: 1, stretch: 1, boost: 1, step: 3 }, { params: pack(wash), speed: 1, paused: false, interactive: false, renderer: 'cpu' })!
    await until(() => it.stats().width * it.stats().height > 40000, 'more than 40000 pixels', 5)
    it.unmount()
  }
  await new Promise((done) => setTimeout(done, 1200)) // the threads of the last check are gone by now
  await visit()
  const first = started
  await visit()
  window.Worker = Real
  equal(first > 0, true, 'threads started')
  equal(started, first, 'threads after the second page')
})

// Threads that fail stay off for the rest of the page, so the checks that need them come before this.
await check('a slow graphics card shrinks its picture when the threads fail', async () => {
  const { it, size } = await onSlowCard({ make: () => { throw new Error('blocked') } })
  const first = size()
  await until(() => size() < first, 'a smaller picture', 8)
  equal(it.stats().renderer, 'webgl', 'renderer')
  it.unmount()
})

await check('without background threads, a slow machine gets a smaller picture', async () => {
  const host = box()
  host.style.height = '400px'
  // The real shader, held up for 4 microseconds a pixel.
  const cpu: typeof wash.program.cpu = (pixels, width, height, ...rest) => {
    const end = performance.now() + width * height * 0.004
    wash.program.cpu(pixels, width, height, ...rest)
    while (performance.now() < end);
  }
  // Fails in the threads, as they all do on a page whose security policy forbids them.
  const make = () => { throw new Error('blocked') }
  const it = attach(host, { ...wash, program: { ...wash.program, cpu, make } }, { renderer: 'cpu' })
  const pixels = () => it.stats()!.width * it.stats()!.height
  await until(pixels, 'a first frame')
  const first = pixels()
  await until(() => pixels() < first * 0.8, `fewer than ${first} pixels`, 10)
  it.remove()
})

await check('losing the graphics card falls back to JavaScript, and returns', async () => {
  const host = box()
  host.style.height = '100px'
  const it = attach(host, wash, { renderer: 'webgl' })
  const using = (name: string) => until(() => it.stats()?.width && it.stats()?.renderer === name, name)
  await using('webgl')
  const loss = gl!.getExtension('WEBGL_lose_context')!
  loss.loseContext()
  await using('cpu')
  loss.restoreContext()
  await using('webgl')
  it.remove()
  equal(canvases(), 0, 'canvases')
})

await fetch('/results', { method: 'POST', body: JSON.stringify(results) })
