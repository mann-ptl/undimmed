import { define } from '../define.js'
import program from './crescent.glsl'

export default /* @__PURE__ */ define({
  name: 'Crescent',
  program,
  colors: ['#8fa0d8', '#fff5d6', '#ff9468'],
  params: { size: [1, 0.6, 2], cover: [0.8, 0, 1], breeze: [1, 0, 3] },
  scale: 0.75,
  grain: 0.4,
})
