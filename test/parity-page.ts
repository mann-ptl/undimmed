// Draws every shader with WebGL and with JS at the same size and reports how far apart they are.
// Both programs and their inputs are the ones the library ships, not copies.
import { pack } from '../src/undimmed/attach.ts'
import type { Shader } from '../src/undimmed/define.ts'

const shaders = import.meta.glob<Shader>('../src/undimmed/shaders/*.ts', { eager: true, import: 'default' })
const [W, H] = [384, 216]
const pointer = [0.3, 0.1, +(new URLSearchParams(location.search).get('m') ?? 0.5)] as const
const canvas = Object.assign(document.createElement('canvas'), { width: W, height: H })
const gl = canvas.getContext('webgl', { alpha: false, antialias: false })!
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
gl.enableVertexAttribArray(0)
gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

const results = Object.values(shaders).map((definition) => {
  const { name, program } = definition
  const flat = pack(definition)

  const handle = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'],
    [gl.FRAGMENT_SHADER, program.glsl],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(handle, shader)
    const log = gl.getShaderInfoLog(shader)
    if (log?.trim()) return { name, error: log }
  }
  gl.linkProgram(handle)
  gl.useProgram(handle)
  const at = (key: string) => gl.getUniformLocation(handle, key)
  gl.uniform2f(at('S'), W, H)
  gl.uniform1f(at('t'), 47.3)
  gl.uniform1f(at('A'), W / H)
  gl.uniform3f(at('M'), ...pointer)
  let next = 0
  program.uniforms.forEach((key, i) => {
    const value = flat.subarray(next, (next += program.sizes[i]))
    if (value.length === 3) gl.uniform3fv(at(key), value)
    else gl.uniform1fv(at(key), value)
  })
  gl.drawArrays(gl.TRIANGLES, 0, 3)
  const gpu = new Uint8Array(W * H * 4)
  gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, gpu)

  const cpu = new ImageData(W, H)
  for (let i = 0; i < 4; i++) program.cpu(cpu.data, W, H, 47.3, W / H, flat, ...pointer) // warm the JIT
  const start = performance.now()
  for (let i = 0; i < 3; i++) program.cpu(cpu.data, W, H, 47.3, W / H, flat, ...pointer)
  const nsPerPixel = Math.round(((performance.now() - start) / 3 / (W * H)) * 1e6)

  let sum = 0
  let off = 0
  for (let y = 0; y < H; y++)
    for (let i = 0; i < W * 4; i++) {
      const d = Math.abs(cpu.data[y * W * 4 + i] - gpu[(H - 1 - y) * W * 4 + i])
      sum += d
      if (d > 8) off++
    }
  const copy = document.body.appendChild(Object.assign(document.createElement('canvas'), { width: W * 2, height: H })).getContext('2d')!
  copy.drawImage(canvas, 0, 0)
  copy.putImageData(cpu, W, 0)
  return { name, mean: +(sum / (W * H * 3)).toFixed(3), offPercent: +((off / (W * H * 3)) * 100).toFixed(3), nsPerPixel }
})

await fetch('/results', { method: 'POST', body: JSON.stringify(results) })
