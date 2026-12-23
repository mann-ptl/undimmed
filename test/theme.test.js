// The page takes its colors from a palette that anyone can change, so text has to be readable on all of them.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { dye, toneOf } from '../src/site/lib/theme.ts'

const times = (matrix, v) => matrix.map((row) => row[0] * v[0] + row[1] * v[1] + row[2] * v[2])
const toLms = [[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]]
const toRgb = [[4.0767416621, -3.3077115913, 0.2309699292], [-1.2684380046, 2.6097574011, -0.3413193965], [-0.0041960863, -0.7034186147, 1.707614701]]
const parse = (hex) => {
  const digits = hex.length === 4 ? [...hex.slice(1)].map((d) => d + d) : hex.slice(1).match(/../g)
  return digits.map((d) => parseInt(d, 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
}
/** What a browser does with color-mix(in oklab, …), on linear rgb. */
const mix = (a, b, share) => {
  const [from, to] = [a, b].map((color) => times(toLms, color).map(Math.cbrt))
  return times(toRgb, from.map((v, i) => (v * share + to[i] * (1 - share)) ** 3)).map((v) => Math.min(1, Math.max(0, v)))
}
const read = (css) => {
  const [, color, share, pole] = css.match(/^color-mix\(in oklab, (#\w{6}) (\d+)%, (#\w{3})\)$/)
  return mix(parse(color), parse(pole), share / 100)
}
const contrast = (a, b) => {
  const [dim, bright] = [a, b].map(([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05).sort((x, y) => x - y)
  return bright / dim
}

const css = readFileSync(new URL('../src/site/site.css', import.meta.url), 'utf8')
/** How much ink a rule in site.css mixes into the ground. */
const share = (rule) => {
  const found = css.match(new RegExp(`${rule}[^;]*?color-mix\\(in oklab, var\\(--ink\\) (\\d+)%, var\\(--ground\\)\\)`))
  assert.ok(found, `${rule} is not a mix of ink and ground in site.css`)
  return found[1] / 100
}

const steps = ['00', '33', '66', '80', '99', 'cc', 'ff']
const cube = steps.flatMap((r) => steps.flatMap((g) => steps.map((b) => `#${r}${g}${b}`)))
const entry = { dye: [0, 1] }

test('text is readable whatever colors someone picks', () => {
  const [soft, plate, comment, track] = ['--soft:', '--plate:', '\\.comment { color:', '\\.slider input {[^}]*background:'].map(share)
  for (const a of cube) for (const b of cube) {
    const colors = dye(entry, [a, b])
    const [ground, ink] = [read(colors['--ground']), read(colors['--ink'])]
    assert.ok(contrast(mix(ink, ground, soft), ground) >= 4.5, `soft text, ${a} ${b}`)
    assert.ok(contrast(mix(ink, ground, comment), mix(ink, ground, plate)) >= 4.5, `code comments, ${a} ${b}`)
    assert.ok(contrast(mix(ink, ground, track), ground) >= 3, `slider lines, ${a} ${b}`)
  }
})

test('the tone follows the ground, wherever it is in the palette', () => {
  assert.equal(toneOf({ dye: [0, 1] }, ['#000000', '#ffffff']), 'dark')
  assert.equal(toneOf({ dye: [1, 0] }, ['#000000', '#ffffff']), 'light')
})
