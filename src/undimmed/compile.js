// One shader source in, two programs out: GLSL for WebGL, plain JS for machines without it.
//
// It stays this small because shaders are written in *scalar* GLSL. With no vectors in the
// source, the maths is already valid JavaScript apart from the word `float`. Color is the one
// exception, and it only ever goes through three calls, each a statement of its own:
//   tint(c, k);  blend towards color c      glow(c, k);  add light of color c
//   shade(k);    multiply by k
//
// `hold(a, b) { ... }` is for work that is the same across many pixels in a row. The GPU runs it
// everywhere, and JS only when a or b changes. Declare what it sets just before, as `float name;`
// on a line of its own, and use it once per shader.
//
// Shaders can read:
//   u, v    position, 0 to 1            x, y    position from the centre, y spans 1
//   A       aspect ratio                t       seconds
//   mx, my  pointer in x, y units       m       0 to 1, eases up while the pointer is over it
//   cx, cy  pixel index                 px      height of one pixel. Hard edges must be at least
//                                               this wide or they turn to stairs at CPU resolution.
// Runs at build time (vite.config.ts), so nothing is eval'd in the browser and strict CSPs are fine.
// Generated functions must not use anything from outside themselves: pool.ts sends their source to threads.

const TAU = Math.PI * 2

const strip = (src) => src.replace(/[ \t]*\/\/.*$/gm, '').replace(/^\s*\n/gm, '').trimEnd()

const toJs = (src) =>
  src
    .replace(/\bfloat (\w+)\(([^)]*)\)\s*\{/g, (_, name, args) => `function ${name}(${args.replace(/float /g, '')}) {`)
    .replace(/\bfloat /g, 'let ')
    .replace(/\btint\((\w+),\s*([^;]*)\);/g, (_, c, k) => each(k, (q) => `$${q} += (${c}${q} - $${q}) * $k`))
    .replace(/\bglow\((\w+),\s*([^;]*)\);/g, (_, c, k) => each(k, (q) => `$${q} += ${c}${q} * $k`))
    .replace(/\bhold\((\w+), (\w+)\) \{/g, 'if ($1 !== $$p || $2 !== $$q) { $$p = $1; $$q = $2;')
    .replace(/\bshade\(([^;]*)\);/g, (_, k) => each(k, (q) => `$${q} *= $k`))

// Generated names start with `$`, which GLSL forbids, so they can never clash with a shader's own.
const each = (k, line) => `{ const $k = ${k}; ${['r', 'g', 'b'].map(line).join('; ')}; }`

// The GLSL half of the three color calls. `toJs` above is the other half: change them together.
const header = `precision highp float;
uniform vec2 S;
uniform vec3 M;
uniform float t, A;
#define tint(c, k) C = mix(C, c, k)
#define glow(c, k) C += c * (k)
#define shade(k) C *= k
#define hold(a, b)
`

/** Shared helpers (lib.glsl): the start of every fragment shader, plus the same functions for JS. */
export function compileLib(source) {
  const src = strip(source)
  const own = [...src.matchAll(/^float (\w+)\(/gm)].map((m) => m[1])
  return `// One function that needs nothing from outside, because its source also goes to background threads (pool.ts).
export function tools() {
const { abs, floor, pow, exp, sqrt, min, max } = Math
const fract = (a) => a - floor(a)
const mix = (a, b, k) => a + (b - a) * k
const clamp = (a, lo, hi) => min(max(a, lo), hi)
const step = (a, b) => (b < a ? 0 : 1)
const smoothstep = (a, b, n) => { n = min(max((n - a) / (b - a), 0), 1); return n * n * (3 - 2 * n) }
// Off by less than .000004, far below one step of color, and faster than Math.sin. Folds the angle
// into a quarter turn either side of zero, then needs only four terms.
const sin = (a) => { a = a * ${1 / TAU} - .25; a = ${TAU / 4} - abs(a - floor(a + .5)) * ${TAU}; const q = a * a; return a * (.9999966 + q * (-.16664824 + q * (.00830629 - q * .00018363))) }
const cos = (a) => { a *= ${1 / TAU}; a = ${TAU / 4} - abs(a - floor(a + .5)) * ${TAU}; const q = a * a; return a * (.9999966 + q * (-.16664824 + q * (.00830629 - q * .00018363))) }
// Between the pixels of a grid, blends the squares whose corners look alike. Returns 1 for each square that still has to be drawn.
const blend = (d, w, h, q) => {
  const across = Math.ceil(w / q), todo = new Uint8Array(across * Math.ceil(h / q))
  for (let y = 0, at = 0; y < h; y += q) for (let x = 0; x < w; x += q, at++) {
    const right = min(q, w - 1 - x) * 4, down = min(q, h - 1 - y) * w * 4, o = (y * w + x) * 4
    let c = 0
    while (c < 3) {
      const a = d[o + c], b = d[o + right + c], e = d[o + down + c], f = d[o + right + down + c]
      if (max(a, b, e, f) - min(a, b, e, f) > 12) break
      c++
    }
    if (c < 3) {
      todo[at] = 1
      continue
    }
    for (c = 0; c < 3; c++) {
      const a = d[o + c], b = d[o + right + c], e = d[o + down + c], f = d[o + right + down + c]
      for (let j = 0; j < q && y + j < h; j++) {
        const from = a + (e - a) * j / q, step = (b + (f - b) * j / q - from) / q
        for (let i = 0, p = o + j * w * 4 + c; i < q && x + i < w; i++, p += 4) d[p] = from + step * i
      }
    }
    for (let j = 0; j < q && y + j < h; j++) for (let i = 0; i < q && x + i < w; i++) d[o + (j * w + i) * 4 + 3] = 255
  }
  return todo
}
${toJs(src)}
return { abs, floor, pow, exp, sqrt, min, max, fract, mix, clamp, step, smoothstep, sin, cos, blend, ${own.join(', ')} }
}
export default ${JSON.stringify(`${header}${src}\n`)}
`
}

/** One shader. Returns its uniform names in order, the GLSL, and the source of the JS renderer. */
export function compile(source) {
  const uniforms = []
  const body = strip(source).replace(/^uniform (float|vec3) (\w+);\n/gm, (_, type, name) => {
    uniforms.push({ name, type })
    return ''
  })
  let at = 0
  const unpack = uniforms.map(({ name, type }) =>
    type === 'vec3' ? `${name}r = $P[${at++}], ${name}g = $P[${at++}], ${name}b = $P[${at++}]` : `${name} = $P[${at++}]`,
  )
  const glsl = `${uniforms.map((q) => `uniform ${q.type} ${q.name};`).join('\n')}
void main() {
float u = gl_FragCoord.x / S.x, v = gl_FragCoord.y / S.y, x = (u - .5) * A, y = v - .5, px = 1. / S.y, cx = floor(gl_FragCoord.x), cy = floor(gl_FragCoord.y), mx = M.x, my = M.y, m = M.z;
vec3 C = vec3(0.);
${body}
gl_FragColor = vec4(sqrt(clamp(C, 0., 1.)) + (hash(gl_FragCoord.x, gl_FragCoord.y) - .5) / 255., 1.);
}`
  const held = [] // outside the loop, so they last from one pixel to the next
  const loop = toJs(body).replace(/^let (\w+);\n/gm, (_, name) => {
    held.push(name)
    return ''
  })
  // Draws rows $F to $F + $N of the picture. With a step above 1 it draws a grid of pixels that far apart, then only the squares where `blend` found an edge.
  const js = `function ($D, $W, $H, t, A, $P, mx, my, m, $Q = 1, $F = 0, $N = $H) {
const px = 1 / $H, ${unpack.join(', ')};
${held.length ? `let $p, $q, ${held.join(', ')};\n` : ''}for (let $k = $Q > 1 ? 0 : 1; $k < 2; $k++) {
const $s = $k ? 1 : $Q, $T = $k && $Q > 1 ? blend($D, $W, $N, $Q) : null, $w = Math.ceil($W / $Q);
for (let $j = 0; $j < $N; $j += $s) {
const v = 1 - ($F + $j + .5) / $H, y = v - .5, cy = $H - 1 - $F - $j;
for (let $i = 0; $i < $W; $i += $s) {
if ($T && !$T[($j / $Q | 0) * $w + ($i / $Q | 0)]) { $i += $Q - 1; continue }
const u = ($i + .5) / $W, x = (u - .5) * A, cx = $i;
const $o = ($j * $W + $i) * 4;
let $r = 0, $g = 0, $b = 0;
${loop}
$D[$o] = sqrt(max($r, 0)) * 255; $D[$o + 1] = sqrt(max($g, 0)) * 255; $D[$o + 2] = sqrt(max($b, 0)) * 255; $D[$o + 3] = 255;
}
}
}
}`
  return { uniforms, glsl, js }
}

/** The ES module a `.glsl` import turns into. Its `glsl` is the whole fragment shader, ready to compile. */
export function compileModule(source, libPath) {
  const { uniforms, glsl, js } = compile(source)
  return `import start, { tools } from ${JSON.stringify(libPath)}
function make({ abs, floor, pow, exp, sqrt, min, max, hash, noise, fbm, bayer, fract, mix, clamp, step, smoothstep, sin, cos, blend }) {
return ${js}
}
export default { uniforms: ${JSON.stringify(uniforms.map((q) => q.name))}, sizes: ${JSON.stringify(uniforms.map((q) => (q.type === 'vec3' ? 3 : 1)))}, glsl: start + ${JSON.stringify(glsl)}, tools, make, cpu: /* @__PURE__ */ make(/* @__PURE__ */ tools()) }
`
}
