// Draws the social images and icons with the library's own CPU renderer, and measures the titles.
import '@fontsource-variable/archivo/wdth.css'
import type { Shader } from 'undimmed'
import { fit, type Fit } from '../src/site/lib/fit'
import { catalog } from '../src/site/lib/catalog'
import { pack } from '../src/undimmed/attach'

const shaders = import.meta.glob<Shader>('../src/undimmed/shaders/*.ts', { eager: true, import: 'default' })

function draw(slug: string, width: number, height: number, noise = true) {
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
  const grain = noise ? (shader.grain ?? 0.35) * 34 : 0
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
for (const word of [...catalog.map((c) => c.name), 'Undimmed', 'WebGL', 'No GPU', 'JavaScript', 'Eclipsed']) {
  const probe = document.createElement('span')
  probe.textContent = word
  probe.style.cssText = 'position:absolute;white-space:nowrap;text-transform:uppercase;font:800 200px "Archivo Variable";letter-spacing:-.025em'
  document.body.append(probe)
  fits[word] = fit(probe)
  probe.remove()
}

const files: Record<string, string> = {}
const social = (file: string, slug: string, title: string, line: string) => {
  const entry = catalog.find((c) => c.slug === slug)!
  const { canvas, ctx } = draw(slug, 1200, 630)
  const ground = entry.colors[entry.dye[0]]
  for (const [from, to, alpha] of [[630, 260, 'b0'], [0, 170, 'd0']] as const) {
    const scrim = ctx.createLinearGradient(0, from, 0, to)
    scrim.addColorStop(0, ground + alpha)
    scrim.addColorStop(1, ground + '00')
    ctx.fillStyle = scrim
    ctx.fillRect(0, 0, 1200, 630)
  }
  ctx.fillStyle = entry.tone === 'dark' ? '#ffffff' : '#0b0b0c'
  ctx.font = '650 34px "Archivo Variable"'
  ctx.letterSpacing = '-0.8px'
  ctx.fillText(line, 44, 74)
  if (title !== 'Undimmed') {
    ctx.textAlign = 'right'
    ctx.fillText('Undimmed', 1156, 74)
    ctx.textAlign = 'left'
  }
  // Canvas only knows named widths, so take the nearest and scale the rest of the way.
  const named = ([[62.5, 'extra-condensed'], [75, 'condensed'], [87.5, 'semi-condensed'], [100, 'normal'], [112.5, 'semi-expanded'], [125, 'expanded']] as const)
    .toSorted((a, b) => Math.abs(a[0] - fits[title].stretch) - Math.abs(b[0] - fits[title].stretch))[0][1]
  const size = Math.min(1112 / fits[title].em, 360)
  ctx.font = `800 ${size}px "Archivo Variable"`
  ctx.fontStretch = named
  ctx.letterSpacing = `${size * -0.025}px`
  const word = title.toUpperCase()
  const width = fits[title].em * size
  ctx.setTransform(width / ctx.measureText(word).width, 0, 0, 1, 40, 584)
  ctx.fillText(word, 0, 0)
  files[`og/${file}.jpg`] = canvas.toDataURL('image/jpeg', 0.84)
}
social('home', 'fluted', 'Undimmed', 'Hero shaders that don’t need a GPU')
for (const c of catalog) social(c.slug, c.slug, c.name, c.kind)
for (const size of [180, 192, 512]) files[`icon-${size}.png`] = draw('eclipse', size, size, false).canvas.toDataURL('image/png')

await fetch('/results', { method: 'POST', body: JSON.stringify({ fits, files }) })
