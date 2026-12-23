import { define } from '../define.js'
import program from './haze.glsl'

export default /* @__PURE__ */ define({
  name: 'Haze',
  program,
  colors: ['#070d12', '#ff9d45', '#2fb4d6'],
  params: { spread: [0.15, 0.05, 0.4], sway: [0.22, 0, 0.6], haze: [0.8, 0, 1] },
  grain: 0.45,
})
