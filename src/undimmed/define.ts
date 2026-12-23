import type { Options, Program, Renderer, Stats } from './engine.js'

export type { Renderer, Stats }

/** `[default, min, max]` */
export type Range = readonly [number, number, number]

/** A compiled shader with its defaults. */
export interface Shader<P extends string = string> extends Partial<Options> {
  name: string
  program: Program
  colors: readonly string[]
  params: Record<P, Range>
  /** Film grain, 0 to 1. */
  grain?: number
}

export type ShaderProps<P extends string = string> = {
  /** Hex colors, in the order the shader lists them. Missing ones keep their default. */
  colors?: readonly string[]
  /** Time multiplier. 0 holds a still frame. */
  speed?: number
  paused?: boolean
  /** Follow the pointer. On by default. */
  interactive?: boolean
  /** Film grain, 0 to 1. */
  grain?: number
  renderer?: Renderer
} & { [K in P]?: number }

export const DEFAULT_GRAIN = 0.35

/** Types a definition by its own parameter names. */
export const define = <P extends string>(shader: Shader<P>) => shader
