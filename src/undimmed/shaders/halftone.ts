import { define } from '../define.js'
import program from './halftone.glsl'

export default /* @__PURE__ */ define({
  name: 'Halftone',
  program,
  colors: ['#eceef2', '#3448e8', '#ff5b34'],
  params: { rows: [26, 12, 40], swell: [0.9, 0.2, 1.2], drift: [1, 0, 4] },
  scale: 1,
  boost: 4,
  step: 1,
  grain: 0.15,
})
