import { define } from '../define.js'
import program from './contour.glsl'

export default /* @__PURE__ */ define({
  name: 'Contour',
  program,
  colors: ['#f4efe4', '#dfe5cf', '#2f6b52', '#e4572e'],
  params: { scale: [1, 0.5, 2], lines: [1, 0.5, 1.8], weight: [1, 0.5, 2.5] },
  scale: 1,
  step: 1,
  boost: 1.5,
  grain: 0.25,
})
