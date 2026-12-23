import { closePool, drawInPool, pool, type Job } from './pool.js'

/** What a `.glsl` file compiles to. */
export interface Program {
  uniforms: string[]
  /** Numbers in each uniform: 3 for a color, 1 for anything else. */
  sizes: number[]
  /** The whole fragment shader. */
  glsl: string
  /** Draws `rows` rows from `first` down, for a picture of this height. `step` is explained in Options. */
  cpu(pixels: Uint8ClampedArray, width: number, height: number, time: number, aspect: number, params: Float32Array, mx: number, my: number, m: number, step?: number, first?: number, rows?: number): void
  /** Makes `cpu` out of what `tools` returns. The source of both also runs in background threads. */
  make: Function
  tools: Function
}

/** `auto` uses WebGL when it is hardware-backed. `webgl` accepts a software driver. `cpu` is always JS. */
export type Renderer = 'auto' | 'webgl' | 'cpu'

export interface Stats {
  renderer: 'webgl' | 'cpu'
  width: number
  height: number
  /** Milliseconds the last frame spent on the main thread. */
  ms: number
}

export interface Settings {
  /** Every uniform in order, colors flattened to three linear values. */
  params: Float32Array
  speed: number
  paused: boolean
  /** Whether the shader follows the pointer. */
  interactive: boolean
  renderer: Renderer
}

export interface Options {
  /** GPU pixels per CSS pixel. Soft shaders look the same at half size for a quarter of the memory. */
  scale: number
  /** How much wider than tall CPU pixels may be. High for shaders whose detail is all horizontal. */
  stretch: number
  /** CPU pixels it gets for each one another shader gets. High for shaders that are cheap and full of edges. */
  boost: number
  /**
   * In JS, works out one pixel in this many each way, and the ones between only where those differ.
   * Has to be smaller than the shader's smallest detail. 1 draws them all.
   */
  step: number
  /** Draws one pixel per block of this many CSS pixels, with hard edges. For dither. */
  cell?: number
}

interface Instance extends Options {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  program: Program
  settings: Settings
  image?: ImageData
  time: number
  /** Eased pointer: x, y in shader units, then presence. */
  pointer: [number, number, number]
  cssWidth: number
  cssHeight: number
  visible: boolean
  dirty: boolean
  /** Whether its canvas has yet to be drawn on. */
  blank: boolean
  drawn: number
  stats: Stats
}

const CPU_FRAME = 1000 / 30
const MIN_FRAME = 11 // runs 60, 75 and 90 Hz screens natively and halves faster ones
const PAGE_BUDGET = 6 // ms per frame, shared by every canvas that JS draws on the page's own thread
const POOL_BUDGET = 12 // the same for each background thread, which holds nothing up
const CPU_SHARE = 7000 // pixels below which a canvas looks smeared; canvases take turns instead
const STILL_PIXELS = 50000 // a still image is drawn once, so it can afford more
const STILL_FIRST_PIXELS = 20000 // when the background threads will draw it again, sharper
const STILL_POOL_PIXELS = 500000
const MAX_GPU_PIXELS = 1.5e6

const instances = new Map<Element, Instance>()
let raf = 0
let lastFrame = 0
let lastCpu = 0
let clock = 20
let observers: { size: ResizeObserver; view: IntersectionObserver; still: MediaQueryList } | undefined

// ---------------------------------------------------------------------------
// WebGL: one context for the whole page. Each instance draws here, then copies to its own 2D canvas.
// Browsers cap contexts at about 16, and a 2D canvas can change renderer mid-flight.

type Linked = { handle: WebGLProgram; ready: boolean; size: WebGLUniformLocation | null; time: WebGLUniformLocation | null; aspect: WebGLUniformLocation | null; pointer: WebGLUniformLocation | null; params: (WebGLUniformLocation | null)[] }
let gl: WebGLRenderingContext | null = null
let attempts = 0 // 1: asked for hardware WebGL, 2: asked for any
let software = false
let parallel: { COMPLETION_STATUS_KHR: number } | null = null
let linked = new Map<Program, Linked | null>()

function openGl(wanted: 1 | 2) {
  while (!gl && attempts < wanted) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1
    const context = canvas.getContext('webgl', {
      alpha: false, antialias: false, depth: false, stencil: false,
      failIfMajorPerformanceCaveat: ++attempts === 1,
    })
    if (!context) {
      software = true
      continue
    }
    const info = context.getExtension('WEBGL_debug_renderer_info')
    const name = String(context.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : context.RENDERER))
    software ||= /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name)
    const start = () => {
      gl = context
      linked = new Map()
      parallel = context.getExtension('KHR_parallel_shader_compile')
      context.bindBuffer(context.ARRAY_BUFFER, context.createBuffer())
      context.bufferData(context.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), context.STATIC_DRAW)
      context.enableVertexAttribArray(0)
      context.vertexAttribPointer(0, 2, context.FLOAT, false, 0, 0)
    }
    start()
    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault() // lets the browser restore it; everything renders on the CPU until then
      gl = null
      attempts = 2
      wakeAll()
    })
    canvas.addEventListener('webglcontextrestored', () => {
      start()
      wakeAll()
    })
  }
}

/** The linked program, or null while the driver is still compiling it or if it failed. */
function link(program: Program): Linked | null {
  if (!gl) return null
  let entry = linked.get(program)
  if (entry === undefined) {
    const handle = gl.createProgram()
    const sources: [number, string][] = [
      [gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'],
      [gl.FRAGMENT_SHADER, program.glsl],
    ]
    for (const [type, source] of sources) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(handle, shader)
      gl.deleteShader(shader)
    }
    gl.bindAttribLocation(handle, 0, 'p')
    gl.linkProgram(handle)
    entry = { handle, ready: false, size: null, time: null, aspect: null, pointer: null, params: [] }
    linked.set(program, entry)
    if (parallel) return null
  }
  if (!entry || entry.ready) return entry
  if (parallel && !gl.getProgramParameter(entry.handle, parallel.COMPLETION_STATUS_KHR)) return null
  if (!gl.getProgramParameter(entry.handle, gl.LINK_STATUS)) {
    if (!gl.isContextLost()) console.warn('undimmed: shader failed to link, using the CPU renderer.', gl.getProgramInfoLog(entry.handle))
    linked.set(program, null)
    return null
  }
  const find = (name: string) => gl!.getUniformLocation(entry.handle, name)
  Object.assign(entry, { ready: true, size: find('S'), time: find('t'), aspect: find('A'), pointer: find('M'), params: program.uniforms.map(find) })
  return entry
}

const wantsGl = ({ program, settings: { renderer } }: Instance) => {
  if (renderer === 'cpu' || (renderer === 'auto' && inJs.has(program) && pool() !== 'closed')) return false
  openGl(renderer === 'webgl' ? 2 : 1)
  return !!gl && (renderer === 'webgl' || !software)
}

function drawGl(it: Instance, program: Linked, width: number, height: number) {
  const context = gl!
  const target = context.canvas as HTMLCanvasElement
  if (target.width < width) target.width = width
  if (target.height < height) target.height = height
  resize(it, width, height)
  it.blank = false
  context.viewport(0, 0, width, height)
  context.useProgram(program.handle)
  context.uniform2f(program.size, width, height)
  context.uniform1f(program.time, it.time)
  context.uniform1f(program.aspect, it.cssWidth / it.cssHeight)
  context.uniform3f(program.pointer, ...it.pointer)
  const { settings: { params }, program: { sizes } } = it
  for (let i = 0, at = 0; i < sizes.length; at += sizes[i++]) {
    if (sizes[i] === 3) context.uniform3f(program.params[i], params[at], params[at + 1], params[at + 2])
    else context.uniform1f(program.params[i], params[at])
  }
  context.drawArrays(context.TRIANGLES, 0, 3)
  it.ctx.drawImage(target, 0, target.height - height, width, height, 0, 0, width, height)
}

// ---------------------------------------------------------------------------
// CPU: the same maths in JS at low resolution, scaled up by CSS.

/** How many pixels fit in a frame. Starts low while the JIT warms up, then climbs to whatever fits the budget. */
interface Load {
  budget: number
  pixels: number
  average: number
  settle: number
}
const onPage: Load = { budget: PAGE_BUDGET, pixels: 12000, average: 0, settle: 0 }
const inPool: Load = { budget: POOL_BUDGET, pixels: 60000, average: 0, settle: 0 }
let cpuCost = 0

/** The size to draw at, for about this many pixels. */
function measure(it: Instance, pixels: number): [width: number, height: number, step: number] {
  pixels *= it.boost
  if (it.cell) {
    // Whole multiples of the cell, so a slow machine gets bigger dots and never blurry ones.
    const cell = it.cell * Math.max(1, Math.ceil(Math.sqrt((it.cssWidth * it.cssHeight) / it.cell ** 2 / Math.max(pixels, 1) / 1.6)))
    return [Math.max(1, Math.round(it.cssWidth / cell)), Math.max(1, Math.round(it.cssHeight / cell)), 1]
  }
  const width = Math.min(it.cssWidth, Math.max(8, Math.sqrt((pixels * it.cssWidth * it.stretch) / it.cssHeight)))
  const height = Math.min(it.cssHeight, Math.max(8, pixels / width))
  // The last pixel each way has to be on the grid.
  const fit = (size: number) => Math.round((size - 1) / it.step) * it.step + 1
  return [fit(width), fit(height), it.step]
}

const scene = (it: Instance): Job['scene'] => [it.time, it.cssWidth / it.cssHeight, it.settings.params, ...it.pointer]

function drawCpu(it: Instance, pixels: number) {
  const start = performance.now()
  const [width, height, step] = measure(it, pixels)
  resize(it, width, height)
  if (it.image?.width !== width || it.image.height !== height) it.image = it.ctx.createImageData(width, height)
  it.program.cpu(it.image.data, width, height, ...scene(it), step)
  it.ctx.putImageData(it.image, 0, 0)
  it.blank = false
  it.stats = { renderer: 'cpu', width, height, ms: performance.now() - start }
}

/** Sends pictures to the background threads. They land when all are done, so nothing on the page is a frame behind the rest. */
function sendCpu(list: Instance[], pixels: number, load?: Load) {
  const total = list.reduce((sum, it) => sum + it.cssWidth * it.cssHeight, 0)
  const jobs = list.map((it): Job => {
    const [width, height, step] = measure(it, (pixels * it.cssWidth * it.cssHeight) / total)
    return { program: it.program, width, height, step, scene: scene(it) }
  })
  drawInPool(jobs, (pictures, ms) => {
    if (load) adaptCpu(load, ms)
    list.forEach((it, i) => {
      // It may be gone, out of view or on the GPU by now.
      if (instances.get(it.canvas) !== it || !it.visible || (wantsGl(it) && link(it.program))) return
      const start = performance.now()
      const { width, height } = jobs[i]
      resize(it, width, height)
      for (const { first, pixels } of pictures[i]) it.ctx.putImageData(new ImageData(pixels, width), 0, first)
      it.stats = { renderer: 'cpu', width, height, ms: performance.now() - start }
    })
  })
}

function adaptCpu(load: Load, ms: number) {
  load.average = load.average ? load.average * 0.85 + ms * 0.15 : ms
  // Another shader can cost ten times as much, and that shouldn't take half a second to notice.
  if (++load.settle < (load.average > load.budget * 2 ? 3 : 15)) return
  const room = load.budget / load.average
  if (room < 1 || room > 1.4) load.pixels = Math.min(500000, Math.max(3000, load.pixels * Math.min(2, Math.max(0.3, room * 0.9))))
  load.settle = load.average = 0
}

// When most frames run late, time one frame on the graphics card. If the card isn't the cause, leave it alone:
// it may be a 30 Hz battery saver, or the page's own work. If it is, see whether the background threads can
// draw at least half as many pixels, which is what shrinking once would leave. If so `auto` moves to JS,
// and otherwise the picture shrinks.
const GPU_SLOW = 10 // ms
const SMALLEST = 0.35
const TRIAL = 12 // pictures drawn in JS without showing them
const shrunk = new Map<Program, number>()
const inJs = new Set<Program>()
let gpuFrames: number[] = []
let gpuCheck = false
let trial: { list: Instance[]; times: number[] } | null = null

/** Waits until the card has drawn everything. Slow, so only for timing it. */
const finishGl = () => gl?.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))

function watchGpu(delta: number) {
  if (trial || delta > 250) return
  gpuFrames.push(delta)
  if (gpuFrames.length < 30) return
  gpuCheck = gpuFrames.sort((a, b) => a - b)[15] > 21
  gpuFrames = []
}

function shrink(list: Instance[]) {
  for (const { program } of list) shrunk.set(program, Math.max(SMALLEST, (shrunk.get(program) ?? 1) * 0.7))
}

function tryInJs({ list, times }: NonNullable<typeof trial>) {
  const jobs = list.map((it): Job => {
    const [width, height, step] = measure(it, (it.canvas.width * it.canvas.height * 0.49) / it.boost)
    return { program: it.program, width, height, step, scene: scene(it) }
  })
  drawInPool(jobs, (_, ms) => {
    if (times.push(ms) < TRIAL || trial?.list !== list) return
    trial = null
    // The first few are slower, until the browser has optimized the code.
    if (times.sort((a, b) => a - b)[TRIAL / 2] > POOL_BUDGET) return shrink(list)
    for (const { program } of list) inJs.add(program)
    inPool.pixels = jobs.reduce((sum, job, i) => sum + (job.width * job.height) / list[i].boost, 0)
    inPool.settle = inPool.average = 0
  })
}

// ---------------------------------------------------------------------------
// Pointer. One listener; each instance eases towards it so nothing snaps.

const mouse = { x: 0, y: 0, here: false }

function follow(it: Instance, step: number) {
  const box = mouse.here && it.settings.interactive ? it.canvas.getBoundingClientRect() : undefined
  const over = !!box && mouse.x >= box.left && mouse.x <= box.right && mouse.y >= box.top && mouse.y <= box.bottom
  const at = it.pointer
  if (over) {
    const x = (mouse.x - box.left - box.width / 2) / box.height
    const y = 0.5 - (mouse.y - box.top) / box.height
    const pull = at[2] < 0.02 ? 1 : 1 - Math.exp(-step * 6)
    at[0] += (x - at[0]) * pull
    at[1] += (y - at[1]) * pull
  }
  at[2] += ((over ? 1 : 0) - at[2]) * (1 - Math.exp(-step * 2.5))
}

// ---------------------------------------------------------------------------
// One loop for every instance.

function resize(it: Instance, width: number, height: number) {
  if (it.canvas.width !== width) it.canvas.width = width
  if (it.canvas.height !== height) it.canvas.height = height
}

function frame(now: number) {
  raf = 0
  const delta = now - lastFrame
  if (delta < MIN_FRAME) return schedule()
  lastFrame = now
  // At the resolution floor a slow machine drops frames instead, keeping JS under a fifth of the thread.
  const cpuTurn = now - lastCpu >= Math.max(CPU_FRAME - 4, cpuCost * 5)
  const step = Math.min(delta, 100) / 1000
  clock += step

  const live = [...instances.values()].filter((it) => it.visible && it.cssWidth && it.cssHeight)
  const onCpu: Instance[] = []
  const onGpu: Instance[] = []
  if (gpuCheck) finishGl()
  const began = performance.now()
  for (const it of live) {
    const moving = isMoving(it)
    if (moving) {
      it.time += step * it.settings.speed
      follow(it, step)
    }
    if (!moving && !it.dirty) continue
    const program = wantsGl(it) ? link(it.program) : null
    if (!program) {
      onCpu.push(it) // includes GPU instances whose shader is still compiling, so nothing pops in
      continue
    }
    const start = performance.now()
    const area = it.cssWidth * it.cssHeight
    const scale = it.cell ? 1 / it.cell : Math.min(it.scale * (shrunk.get(it.program) ?? 1), Math.sqrt(MAX_GPU_PIXELS / area))
    drawGl(it, program, Math.max(1, Math.round(it.cssWidth * scale)), Math.max(1, Math.round(it.cssHeight * scale)))
    it.stats = { renderer: 'webgl', width: it.canvas.width, height: it.canvas.height, ms: performance.now() - start }
    it.dirty = false
    if (moving) onGpu.push(it)
  }
  if (gpuCheck) {
    finishGl()
    gpuCheck = false
    if (onGpu.length && performance.now() - began > GPU_SLOW) {
      if (!onCpu.length && onGpu.every((it) => it.settings.renderer === 'auto') && pool() !== 'closed') trial = { list: onGpu, times: [] }
      else shrink(onGpu)
    }
  } else if (onGpu.some((it) => shrunk.get(it.program) !== SMALLEST)) watchGpu(delta)
  else gpuFrames = []
  if (trial && (onCpu.length || onGpu.length !== trial.list.length || onGpu.some((it, i) => it !== trial!.list[i]))) trial = null
  if (trial && pool() === 'closed') {
    shrink(trial.list)
    trial = null
  }
  if (trial && pool() === 'open' && now - lastCpu >= CPU_FRAME - 4) {
    lastCpu = now
    tryInJs(trial)
  }

  const paint = (it: Instance, pixels: number) => {
    drawCpu(it, pixels)
    it.drawn = now
    it.dirty = compiling(it) // a still image waits for its GPU version
  }
  // The threads are only worth starting for what stays in JS.
  const threads = onCpu.some((it) => !compiling(it)) ? pool() : 'closed'

  // One still image per frame, so a page full of them never blocks for long.
  const stills = onCpu.filter((it) => !isMoving(it) && (it.blank || !compiling(it)))
  const still = stills.find((it) => it.blank) ?? stills[0] // an empty one can't wait for a sharper one
  if (still) {
    if (threads === 'closed' || still.blank) {
      paint(still, threads === 'closed' ? STILL_PIXELS : STILL_FIRST_PIXELS)
      still.dirty ||= threads !== 'closed' // comes back sharper from the threads
    } else if (threads === 'open') {
      sendCpu([still], STILL_POOL_PIXELS)
      still.dirty = false
    }
  }

  // Until the threads are up, frames are drawn right here, so nothing starts out blank.
  const moving = onCpu.filter((it) => isMoving(it) && (threads === 'closed' || threads === 'starting' || compiling(it)))
  const sent = onCpu.filter((it) => isMoving(it) && !moving.includes(it))
  const turnOf = (list: Instance[], { pixels }: Load) => list.sort((a, b) => a.drawn - b.drawn).slice(0, Math.max(1, Math.floor(pixels / CPU_SHARE)))
  if (cpuTurn && moving.length) {
    lastCpu = now
    const start = performance.now()
    const turn = turnOf(moving, onPage)
    const total = turn.reduce((sum, it) => sum + it.cssWidth * it.cssHeight, 0)
    for (const it of turn) paint(it, (onPage.pixels * it.cssWidth * it.cssHeight) / total)
    cpuCost = performance.now() - start
    adaptCpu(onPage, cpuCost)
  } else if (threads === 'open' && pool() === 'open' && sent.length && now - lastCpu >= CPU_FRAME - 4) {
    lastCpu = now
    cpuCost = 0
    const turn = turnOf(sent, inPool)
    for (const it of turn) {
      it.drawn = now
      it.dirty = false
    }
    sendCpu(turn, inPool.pixels, inPool)
  }
  schedule()
}

const compiling = (it: Instance) => wantsGl(it) && linked.get(it.program) !== null
const isMoving = (it: Instance) => !it.settings.paused && it.settings.speed !== 0 && !observers!.still.matches

/** Runs the loop only while something on screen is moving or stale. */
function schedule() {
  if (raf) return
  for (const it of instances.values()) {
    if (it.visible && it.cssWidth && it.cssHeight && (it.dirty || isMoving(it))) {
      raf = requestAnimationFrame(frame)
      return
    }
  }
}

function wakeAll() {
  for (const it of instances.values()) it.dirty = true
  schedule()
}

function observe() {
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  still.addEventListener('change', wakeAll)
  const passive = { passive: true }
  addEventListener('pointermove', (event) => Object.assign(mouse, { x: event.clientX, y: event.clientY, here: true }), passive)
  document.addEventListener('pointerleave', () => (mouse.here = false), passive)
  addEventListener('pointerup', (event) => event.pointerType === 'touch' && (mouse.here = false), passive)
  observers = {
    still,
    size: new ResizeObserver((entries) => {
      for (const { target, contentRect } of entries) {
        const it = instances.get(target)
        if (!it) continue
        it.cssWidth = Math.round(contentRect.width)
        it.cssHeight = Math.round(contentRect.height)
        it.dirty = true
      }
      schedule()
    }),
    view: new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          const it = instances.get(target)
          if (!it) continue
          // Everything shares one clock, so the same shader on two pages is in the same place.
          if (isIntersecting && !it.visible) it.time = clock
          it.visible = isIntersecting
          it.dirty = true
          if (!isIntersecting) {
            it.canvas.width = it.canvas.height = 0 // hands the pixel buffer back
            it.image = undefined
            it.blank = true
          }
        }
        schedule()
      },
      { rootMargin: '15%' },
    ),
  }
  return observers
}

/** Starts drawing `program` into `canvas`. The canvas is sized by CSS; its resolution is managed here. */
export function mount(canvas: HTMLCanvasElement, program: Program, options: Options, settings: Settings) {
  const ctx = canvas.getContext('2d', { alpha: false })
  if (!ctx) return // the component's CSS background stays visible
  const it: Instance = {
    ...options, canvas, ctx, program, settings,
    time: clock, pointer: [0, 0, 0], cssWidth: 0, cssHeight: 0, visible: false, dirty: true, blank: true, drawn: 0,
    stats: { renderer: 'cpu', width: 0, height: 0, ms: 0 },
  }
  const { size, view } = observers ?? observe()
  instances.set(canvas, it)
  size.observe(canvas)
  view.observe(canvas)
  return {
    update(next: Settings) {
      it.settings = next
      it.dirty = true
      schedule()
    },
    stats: () => it.stats,
    unmount() {
      size.unobserve(canvas)
      view.unobserve(canvas)
      instances.delete(canvas)
      canvas.width = canvas.height = 0
      if (instances.size) return
      // Going to another page removes one shader just before it adds the next.
      setTimeout(() => instances.size || closePool(), 1000)
      if (gl) gl.canvas.width = gl.canvas.height = 1
    },
  }
}
