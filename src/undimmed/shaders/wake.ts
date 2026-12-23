import { define } from '../define.js'
import program from './wake.glsl'

export default /* @__PURE__ */ define({
  name: 'Wake',
  program,
  colors: ['#1f49b6', '#122f86', '#f4f1e6', '#ffc93c'],
  params: { size: [1.4, 0.7, 2.5], waves: [1, 0.5, 1.6], swell: [1, 0, 3] },
  scale: 1,
  step: 2,
  grain: 0.25,
})
