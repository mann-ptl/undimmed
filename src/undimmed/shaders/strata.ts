import { define } from '../define.js'
import program from './strata.glsl'

export default /* @__PURE__ */ define({
  name: 'Strata',
  program,
  colors: ['#a99f8f', '#ebe5da', '#ffffff'],
  params: { layers: [9, 4, 18], swell: [1, 0, 2], depth: [1, 0, 2] },
  scale: 1,
  grain: 0.6,
})
