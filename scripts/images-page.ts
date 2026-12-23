// Draws the social images, the README's preview and the icons with the library's own CPU renderer, and measures the titles.
import '@fontsource-variable/archivo/wdth.css'
import type { Shader } from 'undimmed'
import { fit, type Fit } from '../src/site/lib/fit'
import { catalog } from '../src/site/lib/catalog'
import { pack } from '../src/undimmed/attach'

/** Set when only one shader changed: `npm run images -- <shader>`. */
const only = new URLSearchParams(location.search).get('only')
const wanted = catalog.filter((c) => !only || c.slug === only)

const shaders = import.meta.glob<Shader>('../src/undimmed/shaders/*.ts', { eager: true, import: 'default' })

function draw(slug: string, width: number, height: number) {
  const shader = shaders[`../src/undimmed/shaders/${slug}.ts`]
  const cell = shader.cell ? 5 : 1
  const small = new OffscreenCanvas(width / cell, height / cell)
  const image = new ImageData(small.width, small.height)
  shader.program.cpu(image.data, small.width, small.height, 24, width / height, pack(shader), 0, 0, 0)
  small.getContext('2d')!.putImageData(image, 0, 0)
  const canvas = Object.assign(document.createElement('canvas'), { width, height })
  const ctx = canvas.getContext('2d')!
  ctx.imageSmoothingEnabled = cell === 1
  ctx.drawImage(small, 0, 0, width, height)
  const grain = (shader.grain ?? 0.35) * 34
  const pixels = ctx.getImageData(0, 0, width, height)
  for (let i = 0; i < pixels.data.length; i += 4) {
    const light = (pixels.data[i] + pixels.data[i + 1] + pixels.data[i + 2]) / 765
    const n = (Math.random() + Math.random() - 1) * grain * Math.min(1, light * 4)
    for (let c = 0; c < 3; c++) pixels.data[i + c] += n
  }
  ctx.putImageData(pixels, 0, 0)
  return { canvas, ctx }
}

await document.fonts.load('800 200px "Archivo Variable"')
await document.fonts.load('650 40px "Archivo Variable"')

const fits: Record<string, Fit> = {}
for (const word of [...wanted.map((c) => c.name), ...(only ? [] : ['Undimmed', 'WebGL', 'No GPU', 'JavaScript', 'Eclipsed'])]) {
  const probe = document.createElement('span')
  probe.textContent = word
  probe.style.cssText = 'position:absolute;white-space:nowrap;text-transform:uppercase;font:800 200px "Archivo Variable";letter-spacing:-.025em'
  document.body.append(probe)
  fits[word] = fit(probe)
  probe.remove()
}

const files: Record<string, string> = {}
const shade = (ctx: CanvasRenderingContext2D, ground: string, from: number, to: number, alpha: string) => {
  const scrim = ctx.createLinearGradient(0, from, 0, to)
  scrim.addColorStop(0, ground + alpha)
  scrim.addColorStop(1, ground + '00')
  ctx.fillStyle = scrim
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height)
}
const headline = (ctx: CanvasRenderingContext2D, title: string, x: number, y: number, space: number, largest = Infinity) => {
  // Canvas only knows named widths, so take the nearest and scale the rest of the way.
  const named = ([[62.5, 'extra-condensed'], [75, 'condensed'], [87.5, 'semi-condensed'], [100, 'normal'], [112.5, 'semi-expanded'], [125, 'expanded']] as const)
    .toSorted((a, b) => Math.abs(a[0] - fits[title].stretch) - Math.abs(b[0] - fits[title].stretch))[0][1]
  const size = Math.min(space / fits[title].em, largest)
  ctx.font = `800 ${size}px "Archivo Variable"`
  ctx.fontStretch = named
  ctx.letterSpacing = `${size * -0.025}px`
  const word = title.toUpperCase()
  const width = fits[title].em * size
  ctx.setTransform(width / ctx.measureText(word).width, 0, 0, 1, x, y)
  ctx.fillText(word, 0, 0)
}
const social = (file: string, slug: string, title: string, line: string) => {
  const entry = catalog.find((c) => c.slug === slug)!
  const { canvas, ctx } = draw(slug, 1200, 630)
  const ground = entry.colors[entry.dye[0]]
  shade(ctx, ground, 630, 260, 'b0')
  shade(ctx, ground, 0, 170, 'd0')
  ctx.fillStyle = entry.tone === 'dark' ? '#ffffff' : '#0b0b0c'
  ctx.font = '650 34px "Archivo Variable"'
  ctx.letterSpacing = '-0.8px'
  ctx.fillText(line, 44, 74)
  if (title !== 'Undimmed') {
    ctx.textAlign = 'right'
    ctx.fillText('Undimmed', 1156, 74)
    ctx.textAlign = 'left'
  }
  headline(ctx, title, 40, 584, 1112, 360)
  files[`og/${file}.jpg`] = canvas.toDataURL('image/jpeg', 0.84)
}
for (const c of wanted) social(c.slug, c.slug, c.name, c.kind)
if (!only) await everythingElse()

/** What shows more than one shader, or none. */
async function everythingElse() {
  social('home', 'fluted', 'Undimmed', 'Hero shaders that don’t need a GPU')

  // The README's preview: the name, then every shader, six to a row, with a short last row stretched to fill.
  const banner = 500
  const preview = Object.assign(document.createElement('canvas'), { width: 2400, height: banner + Math.ceil(catalog.length / 6) * 300 })
  const wall = preview.getContext('2d')!
  headline(wall, 'Undimmed', 40, 458, 2312)
  // Each letter is filled with its own shader. Keep to bright ones: a dark fill loses the letter.
  const stretch = wall.getTransform().a
  const edges = Array.from({ length: 9 }, (_, i) => 40 + stretch * wall.measureText('UNDIMMED'.slice(0, i)).width)
  wall.resetTransform()
  wall.globalCompositeOperation = 'source-atop'
  for (const [i, slug] of ['lava', 'wash', 'caustics', 'blinds', 'chrome', 'meander', 'bloom', 'dunes'].entries())
    wall.drawImage(draw(slug, Math.ceil(edges[i + 1] - edges[i]), banner).canvas, edges[i], 0)
  wall.globalCompositeOperation = 'destination-over'
  wall.fillStyle = '#060608'
  wall.fillRect(0, 0, 2400, banner)
  catalog.forEach((c, i) => {
    const row = Math.floor(i / 6)
    const width = 2400 / Math.min(6, catalog.length - row * 6)
    const { canvas, ctx } = draw(c.slug, width, 300)
    shade(ctx, c.colors[c.dye[0]], 300, 170, 'd0')
    ctx.fillStyle = c.tone === 'dark' ? '#ffffff' : '#0b0b0c'
    ctx.font = '650 38px "Archivo Variable"'
    ctx.letterSpacing = '-0.8px'
    ctx.fillText(c.name, 22, 276)
    wall.drawImage(canvas, (i % 6) * width, banner + row * 300)
  })
  files['preview.jpg'] = preview.toDataURL('image/jpeg', 0.84)

  // The icons are the favicon on a full square, because phones round the corners themselves.
  const icon = Object.assign(new Image(), { src: '/favicon.svg' })
  await icon.decode()
  for (const size of [180, 192, 512]) {
    const canvas = Object.assign(document.createElement('canvas'), { width: size, height: size })
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#07080d'
    ctx.fillRect(0, 0, size, size)
    ctx.drawImage(icon, 0, 0, size, size)
    files[`icon-${size}.png`] = canvas.toDataURL('image/png')
  }
}

await fetch('/results', { method: 'POST', body: JSON.stringify({ fits, files }) })
