import { attach } from './attach.js'
import type { Shader, ShaderProps } from './define.js'

// Each shader is its own chunk, so a page only downloads the ones it names.
const shaders = import.meta.glob<Shader>('./shaders/*.ts', { import: 'default' })

/**
 * `<undimmed-hero shader="haze" speed="0.5" colors="#000 #f80">…</undimmed-hero>`
 *
 * Works anywhere HTML does. Attributes have the same names as the React props.
 */
class UndimmedHero extends (globalThis.HTMLElement ?? (class {} as typeof HTMLElement)) {
  #instance?: ReturnType<typeof attach>
  #current = ''
  #observer?: MutationObserver

  constructor() {
    super()
    this.attachShadow({ mode: 'open' }).append(document.createElement('slot'))
  }

  connectedCallback() {
    if (getComputedStyle(this).display === 'inline') this.style.display = 'block'
    this.#observer = new MutationObserver((changes) => {
      if (changes.some((change) => change.attributeName !== 'style' && change.attributeName !== 'class')) this.#render()
    })
    this.#observer.observe(this, { attributes: true })
    this.#render()
  }

  disconnectedCallback() {
    this.#observer?.disconnect()
    this.#instance?.remove()
    this.#instance = undefined
    this.#current = ''
  }

  #props() {
    const props: Record<string, unknown> = {}
    for (const { name, value } of this.attributes) props[name] = value
    return {
      ...props,
      colors: this.getAttribute('colors')?.split(/[\s,]+/).filter(Boolean),
      paused: this.hasAttribute('paused') && this.getAttribute('paused') !== 'false',
      interactive: this.getAttribute('interactive') !== 'false',
    } as ShaderProps
  }

  async #render() {
    const name = this.getAttribute('shader')?.toLowerCase() ?? ''
    if (name === this.#current) return this.#instance?.update(this.#props())
    this.#current = name
    this.#instance?.remove()
    this.#instance = undefined
    const load = shaders[`./shaders/${name}.ts`]
    if (!load) {
      const names = Object.keys(shaders).map((path) => path.slice(10, -3))
      return console.error(`<undimmed-hero> has no shader called "${name}". Use one of: ${names.join(', ')}.`)
    }
    const shader = await load()
    if (this.#current === name && this.isConnected && !this.#instance) this.#instance = attach(this, shader, this.#props())
  }
}

if (globalThis.customElements && !customElements.get('undimmed-hero')) customElements.define('undimmed-hero', UndimmedHero)

export { UndimmedHero }
