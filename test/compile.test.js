// Compiles every shader and runs the JS renderer: catches syntax the compiler can't translate,
// NaNs, blank output, and helpers that exist in GLSL but not in JS.
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { format } from '../src/site/lib/format.ts'
import { compile, compileLib, compileModule } from '../src/undimmed/compile.js'

const dir = new URL('../src/undimmed/shaders/', import.meta.url)
const read = (file) => readFileSync(new URL(file, dir), 'utf8')
const asModule = (code) => `data:text/javascript,${encodeURIComponent(code)}`
const lib = asModule(compileLib(read('lib.glsl')))

test('color calls and names translate without clashing', () => {
  const { js, uniforms } = compile('uniform vec3 c1;\nuniform float k;\nfloat b = k * (1. + k);\ntint(c1, max(b, k));\nshade(b);\n')
  assert.deepEqual(uniforms.map((q) => q.name), ['c1', 'k'])
  const { max, sqrt } = Math
  const pixels = new Uint8ClampedArray(4)
  new Function('max', 'sqrt', `return ${js}`)(max, sqrt)(pixels, 1, 1, 0, 1, [1, 0.25, 0, 0.5], 0, 0, 0)
  assert.deepEqual([...pixels], [191, 96, 0, 255]) // sqrt(.75 * .75), sqrt(.1875 * .75)
})

test('the fast sin and cos are close enough for color', async () => {
  const { sin, cos } = (await import(lib)).tools()
  for (let a = -5000; a < 5000; a += 0.37) {
    assert.ok(Math.abs(sin(a) - Math.sin(a)) < 4e-6, `sin ${a}`)
    assert.ok(Math.abs(cos(a) - Math.cos(a)) < 4e-6, `cos ${a}`)
  }
})

test('hold runs its block only when a value changes', () => {
  const { js } = compile('uniform vec3 c1;\nfloat g = floor(u * 2.);\nfloat k;\nhold(g, g) {\n  k = noise(g, 0.);\n}\ntint(c1, k);\n')
  let calls = 0
  const noise = (g) => (calls++, g ? 1 : 0.25)
  const pixels = new Uint8ClampedArray(8 * 4)
  new Function('max', 'sqrt', 'floor', 'noise', `return ${js}`)(Math.max, Math.sqrt, Math.floor, noise)(pixels, 8, 1, 0, 1, [1, 1, 1], 0, 0, 0)
  assert.deepEqual([...pixels].filter((_, i) => i % 4 === 0), [128, 128, 128, 128, 255, 255, 255, 255])
  assert.equal(calls, 2)
})

for (const file of readdirSync(dir).filter((name) => name.endsWith('.glsl') && name !== 'lib.glsl')) {
  test(file, async () => {
    const { default: program } = await import(asModule(compileModule(read(file), lib)))
    const params = program.sizes.flatMap((size, i) => (size === 3 ? [0.1 * i, 0.3, 0.9 - 0.2 * i] : [1]))
    const pixels = new Float64Array(64 * 36 * 4) // floats, so NaN survives to be seen
    program.cpu(pixels, 64, 36, 20, 16 / 9, params, 0.2, 0.1, 0.5)
    assert.ok(pixels.every(Number.isFinite), 'finite')
    assert.ok(new Set(pixels.map(Math.round)).size > 3, 'not flat')
  })
}

test('a picture drawn in bands is the same as in one go', async () => {
  const { default: program } = await import(asModule(compileModule(read('meander.glsl'), lib)))
  const [width, height] = [97, 65]
  const draw = (step, first, rows) => {
    const pixels = new Uint8ClampedArray(width * rows * 4)
    program.cpu(pixels, width, height, 20, 1.5, [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1, 1, 1, 1, 1, 0.9, 1], 0, 0, 0, step, first, rows)
    return pixels
  }
  for (const step of [1, 4]) {
    const whole = draw(step, 0, height)
    for (const [first, rows] of [[0, 25], [24, 41]]) {
      assert.deepEqual(draw(step, first, rows), whole.slice(first * width * 4, (first + rows) * width * 4), `step ${step}, from row ${first}`)
    }
  }
})

test('blending between pixels stays close to drawing them all', async () => {
  for (const [name, params] of [['meander', [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1, 1, 1, 1, 1, 0.9, 1]], ['hoop', [1, 1, 1, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1, 1, 1, 1]]]) {
    const { default: program } = await import(asModule(compileModule(read(`${name}.glsl`), lib)))
    const [all, some] = [1, 4].map((step) => {
      const pixels = new Uint8ClampedArray(321 * 181 * 4)
      program.cpu(pixels, 321, 181, 20, 16 / 9, params, 0, 0, 0, step)
      return pixels
    })
    const off = all.filter((value, i) => Math.abs(value - some[i]) > 12).length / all.length
    assert.ok(off < 0.005, `${name}: ${(off * 100).toFixed(2)}% of the picture is off`)
  }
})

test('a boat in Wake starts again without a jump', async () => {
  const { default: program } = await import(asModule(compileModule(read('wake.glsl'), lib)))
  const [width, height] = [46, 100] // a phone, with the largest wakes
  const draw = (t) => {
    const pixels = new Uint8ClampedArray(width * height * 4)
    program.cpu(pixels, width, height, t, width / height, [0, 0, 1, 0, 0, 0, 1, 1, 1, 1, 1, 0, 2.5, 1, 1], 0, 0, 0)
    return pixels
  }
  for (const i of [0, 1, 2]) {
    const restart = (3 - 0.925 - i / 3) / 0.013
    const after = draw(restart + 0.001)
    const jump = Math.max(...draw(restart - 0.001).map((value, at) => Math.abs(value - after[at])))
    assert.ok(jump < 12, `boat ${i} jumps by ${jump}`)
  }
})

test('the river in Meander leaves a bed without a jump', async () => {
  const { default: program } = await import(asModule(compileModule(read('meander.glsl'), lib)))
  const draw = (t) => {
    const pixels = new Uint8ClampedArray(160 * 90 * 4)
    program.cpu(pixels, 160, 90, t, 16 / 9, [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1, 1, 1, 1, 1, 0.9, 1], 0, 0, 0)
    return pixels
  }
  // Three beds in a row, because their colors take turns.
  for (const left of [21, 28, 35]) {
    const after = draw(left + 0.001)
    const jump = Math.max(...draw(left - 0.001).map((value, at) => Math.abs(value - after[at])))
    assert.ok(jump < 12, `the picture jumps by ${jump} at ${left} seconds`)
  }
})

test('formatting for display changes only whitespace', () => {
  const bare = (code) => code.replace(/\/\/.*$/gm, '').replace(/\s+/g, '')
  for (const file of readdirSync(dir).filter((name) => name.endsWith('.glsl') && name !== 'lib.glsl')) {
    const source = read(file)
    const shown = format(source)
    assert.equal(bare(shown), bare(source), file)
    assert.equal(bare(compile(shown).js), bare(compile(source).js), `${file} compiles to the same program`)
    for (const line of shown.split('\n')) assert.ok(line.length <= 72, `${file} is too wide: ${line}`)
    const { js, glsl } = compile(source)
    for (const code of [js, glsl]) assert.equal(bare(format(code)), bare(code), file)
  }
})

test('every shader is exported, listed on the site and has its images', () => {
  const root = new URL('../', import.meta.url)
  const [exports, catalog, widths] = ['src/undimmed/index.ts', 'src/site/lib/catalog.ts', 'src/site/lib/fits.json'].map((file) => readFileSync(new URL(file, root), 'utf8'))
  for (const file of readdirSync(dir).filter((name) => name.endsWith('.ts'))) {
    const slug = file.slice(0, -3)
    const name = read(file).match(/name: '(\w+)'/)[1]
    assert.equal(name.toLowerCase(), slug, `${file}: the name and the file name must match`)
    assert.ok(exports.includes(`export const ${name} = /* @__PURE__ */ hero(${slug})`), `${name} is not exported from src/undimmed/index.ts`)
    assert.ok(catalog.includes(`entry('${name}',`), `${name} is not in src/site/lib/catalog.ts`)
    assert.ok(name in JSON.parse(widths) && existsSync(new URL(`public/og/${slug}.jpg`, root)), `${name} has no images: run "npm run images -- ${slug}"`)
  }
})
