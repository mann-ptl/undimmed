import type { Program } from './engine.js'

// Background threads for the JS renderer, so that it can take its time without holding up the page.
// Shaders are written so that their source works on its own (compile.js), and it reaches the threads
// as blobs: a library can't count on a bundler, or on the server that hosts it, to serve a worker file.
// A page whose security policy forbids that keeps drawing on its own thread.

export interface Job {
  program: Program
  width: number
  height: number
  step: number
  /** What `cpu` takes between the height and the step. */
  scene: [time: number, aspect: number, params: Float32Array, mx: number, my: number, m: number]
}

/** Part of a picture: whole rows, from `first` down. */
export interface Band {
  first: number
  pixels: Uint8ClampedArray<ArrayBuffer>
}

const thread = `self.made = {}
onmessage = ({ data }) => {
  const began = performance.now()
  const bands = data.map(({ id, url, width, height, step, scene, first, rows, used }) => {
    if (!made[id]) importScripts(url)
    const pixels = new Uint8ClampedArray(used || width * rows * 4)
    made[id](pixels, width, height, ...scene, step, first, rows)
    return { first, pixels }
  })
  postMessage({ bands, ms: performance.now() - began }, bands.map((band) => band.pixels.buffer))
}
postMessage(null)`

let threads: Worker[] = []
let ready = 0
let blocked = false
let answer: ((index: number, bands: Band[], ms: number) => void) | null = null
let scripts = new Map<Program, { id: number; url: string }>()
let urls: string[] = []
let used: ArrayBuffer[][] = [] // each thread's last pixels, which go back to it to be drawn over

const blob = (code: string) => {
  const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }))
  urls.push(url)
  return url
}

export function closePool() {
  for (const it of threads) it.terminate()
  for (const url of urls) URL.revokeObjectURL(url)
  threads = []
  urls = []
  used = []
  scripts = new Map()
  ready = 0
  answer = null
}

function block() {
  blocked = true
  closePool()
}

/** Starts the threads if need be. `closed` means they aren't allowed here. */
export function pool(): 'starting' | 'open' | 'busy' | 'closed' {
  if (blocked) return 'closed'
  if (!threads.length) {
    try {
      const url = blob(thread)
      // Half the cores at most: this is only a background.
      const count = Math.min(4, Math.max(1, (navigator.hardwareConcurrency || 2) >> 1))
      for (let i = 0; i < count; i++) {
        const it = new Worker(url)
        threads.push(it)
        it.onerror = (event) => {
          event.preventDefault()
          block()
        }
        it.onmessage = ({ data }) => (data ? answer?.(i, data.bands, data.ms) : ready++)
      }
    } catch {
      block()
    }
  }
  return blocked ? 'closed' : ready < threads.length ? 'starting' : answer ? 'busy' : 'open'
}

/** Draws the pictures, a band of each on every thread. `done` gets the bands of each picture and the slowest thread's time. */
export function drawInPool(jobs: Job[], done: (pictures: Band[][], ms: number) => void) {
  const pictures: Band[][] = jobs.map(() => [])
  let left = threads.length
  let slowest = 0
  answer = (index, bands, ms) => {
    bands.forEach((band, i) => pictures[i].push(band))
    used[index] = bands.map((band) => band.pixels.buffer)
    slowest = Math.max(slowest, ms)
    if (--left) return
    answer = null
    done(pictures, slowest)
  }
  threads.forEach((it, i) => {
    const back: ArrayBuffer[] = []
    const work = jobs.map(({ program, ...job }, j) => {
      let script = scripts.get(program)
      if (!script) {
        const id = scripts.size
        script = { id, url: blob(`made[${id}] = (${program.make})((${program.tools})())`) }
        scripts.set(program, script)
      }
      // Bands start on the grid and share a row of it, which both sides need to blend towards.
      const squares = (job.height - 1) / job.step
      const [from, to] = [i, i + 1].map((at) => Math.floor((squares * at) / threads.length) * job.step)
      const rows = to - from + 1
      const old = used[i]?.[j]
      const fits = old?.byteLength === job.width * rows * 4
      if (fits) back.push(old)
      return { ...job, ...script, first: from, rows, used: fits ? old : null }
    })
    it.postMessage(work, back)
  })
}
