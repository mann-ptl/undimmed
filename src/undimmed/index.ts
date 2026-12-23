import aurora from './shaders/aurora.js'
import blinds from './shaders/blinds.js'
import bloom from './shaders/bloom.js'
import bokeh from './shaders/bokeh.js'
import caustics from './shaders/caustics.js'
import chrome from './shaders/chrome.js'
import crescent from './shaders/crescent.js'
import dither from './shaders/dither.js'
import dunes from './shaders/dunes.js'
import eclipse from './shaders/eclipse.js'
import fluted from './shaders/fluted.js'
import foliage from './shaders/foliage.js'
import halftone from './shaders/halftone.js'
import haze from './shaders/haze.js'
import hoop from './shaders/hoop.js'
import horizon from './shaders/horizon.js'
import lava from './shaders/lava.js'
import meander from './shaders/meander.js'
import prism from './shaders/prism.js'
import ripple from './shaders/ripple.js'
import silk from './shaders/silk.js'
import smoke from './shaders/smoke.js'
import wake from './shaders/wake.js'
import wash from './shaders/wash.js'
import { hero } from './react.js'

export type { HeroProps } from './react.js'
export type { Range, Renderer, Shader, ShaderProps, Stats } from './define.js'

export const Eclipse = /* @__PURE__ */ hero(eclipse)
export const Chrome = /* @__PURE__ */ hero(chrome)
export const Lava = /* @__PURE__ */ hero(lava)
export const Haze = /* @__PURE__ */ hero(haze)
export const Bloom = /* @__PURE__ */ hero(bloom)
export const Fluted = /* @__PURE__ */ hero(fluted)
export const Dither = /* @__PURE__ */ hero(dither)
export const Foliage = /* @__PURE__ */ hero(foliage)
export const Prism = /* @__PURE__ */ hero(prism)
export const Horizon = /* @__PURE__ */ hero(horizon)
export const Smoke = /* @__PURE__ */ hero(smoke)
export const Aurora = /* @__PURE__ */ hero(aurora)
export const Dunes = /* @__PURE__ */ hero(dunes)
export const Silk = /* @__PURE__ */ hero(silk)
export const Blinds = /* @__PURE__ */ hero(blinds)
export const Caustics = /* @__PURE__ */ hero(caustics)
export const Wash = /* @__PURE__ */ hero(wash)
export const Ripple = /* @__PURE__ */ hero(ripple)
export const Bokeh = /* @__PURE__ */ hero(bokeh)
export const Halftone = /* @__PURE__ */ hero(halftone)
export const Crescent = /* @__PURE__ */ hero(crescent)
export const Wake = /* @__PURE__ */ hero(wake)
export const Hoop = /* @__PURE__ */ hero(hoop)
export const Meander = /* @__PURE__ */ hero(meander)
