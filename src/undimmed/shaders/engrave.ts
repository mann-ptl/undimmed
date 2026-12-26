import { define } from '../define.js'
import program from './engrave.glsl'

export default /* @__PURE__ */ define({
  name: 'Engrave',
  program,
  colors: ['#f1ece0', '#16264d'],
  params: { lines: [32, 16, 56], relief: [1, 0, 1.6], weight: [1, 0.5, 1.4] },
  scale: 1,
  step: 1,
  boost: 4,
  grain: 0.2,
})
