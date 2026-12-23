import { define } from '../define.js'
import program from './blinds.glsl'

export default /* @__PURE__ */ define({
  name: 'Blinds',
  program,
  colors: ['#c2805f', '#ffe7bd'],
  params: { slats: [11, 5, 18], tilt: [0.16, -0.4, 0.4], blur: [0.14, 0.03, 0.25] },
  stretch: 0.5,
  grain: 0.5,
})
