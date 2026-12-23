import { DEFAULT_GRAIN, type Shader, type ShaderProps } from './define.js'
import { mount, type Settings } from './engine.js'

let tile = ''
/**
 * One small noise tile for the page, laid over the canvas by CSS. Because it isn't drawn by the
 * shader it is pin-sharp at any render resolution, which also hides most of the CPU upscaling.
 */
function grainTile() {
  if (tile) return tile
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 192
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''
  const image = ctx.createImageData(192, 192)
  for (let i = 0; i < image.data.length; i += 4) {
    const n = Math.random() + Math.random() - 1
    image.data[i] = image.data[i + 1] = image.data[i + 2] = n > 0 ? 255 : 0
    image.data[i + 3] = Math.abs(n) * 200
  }
  ctx.putImageData(image, 0, 0)
  return (tile = `url(${canvas.toDataURL()})`)
}

/**
 * A hex color to linear light, or nothing if it isn't one. Shaders are opaque, so alpha is ignored.
 * Squaring stands in for the sRGB curve; the shaders end in sqrt.
 */
function linear(color: string) {
  const hex = /^#?([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.exec(color)?.[1]
  if (!hex) return
  const n = parseInt((hex.length < 6 ? hex.replace(/./g, '$&$&') : hex).slice(0, 6), 16)
  return [n >> 16, (n >> 8) & 255, n & 255].map((c) => (c / 255) ** 2)
}

const number = (value: unknown, fallback: number) => (value != null && Number.isFinite(Number(value)) ? Number(value) : fallback)

/** Every uniform's value in order, as both renderers take them. Colors go to the color uniforms in turn. */
export function pack({ program, params, colors }: Shader, props: ShaderProps = {}) {
  const values = props as Record<string, unknown>
  let next = 0
  return new Float32Array(
    program.uniforms.flatMap((name, at) => {
      if (program.sizes[at] === 1) return number(values[name], params[name][0])
      const i = next++
      const wanted = props.colors?.[i] ?? colors[i]
      const color = linear(wanted)
      if (!color) console.warn(`undimmed: "${wanted}" is not a hex color, using ${colors[i]}.`)
      return color ?? linear(colors[i])!
    }),
  )
}

function settings(shader: Shader, props: ShaderProps): Settings {
  return {
    params: pack(shader, props),
    speed: number(props.speed, 1),
    paused: props.paused ?? false,
    interactive: props.interactive ?? true,
    renderer: props.renderer ?? 'auto',
  }
}

const layer = 'position:absolute;inset:0;z-index:-1;width:100%;height:100%;pointer-events:none;'

/**
 * Draws a shader behind the contents of `host`. This is the whole library for any framework:
 * the React components and the custom element are thin wrappers over it. If the host has a shadow
 * root the canvas goes there, where a framework that rewrites the contents can't remove it.
 */
export function attach<P extends string>(host: HTMLElement, shader: Shader<P>, props: ShaderProps<P> = {}) {
  const canvas = document.createElement('canvas')
  const grain = document.createElement('div')
  canvas.style.cssText = layer + (shader.cell ? 'image-rendering:pixelated' : '')
  grain.style.cssText = `${layer}mix-blend-mode:overlay;background-image:${grainTile()}`
  canvas.ariaHidden = grain.ariaHidden = 'true'

  if (getComputedStyle(host).position === 'static') host.style.position = 'relative'
  host.style.isolation ||= 'isolate'
  host.style.overflow ||= 'hidden'
  const ownGround = !host.style.backgroundColor

  const show = (next: ShaderProps<P>) => {
    const strength = number(next.grain, shader.grain ?? DEFAULT_GRAIN)
    grain.style.opacity = String(strength)
    grain.style.display = strength > 0 ? '' : 'none'
    if (ownGround) host.style.backgroundColor = next.colors?.[0] ?? shader.colors[0]
    return settings(shader, next)
  }
  const first = show(props)
  ;(host.shadowRoot ?? host).prepend(canvas, grain)
  const instance = mount(canvas, shader.program, { scale: 0.5, stretch: 1, boost: 1, step: 3, ...shader }, first)

  return {
    update: (next: ShaderProps<P>) => instance?.update(show(next)),
    stats: () => instance?.stats(),
    remove() {
      instance?.unmount()
      canvas.remove()
      grain.remove()
      if (ownGround) host.style.backgroundColor = ''
    },
  }
}
