import { define } from '../define.js'
import program from './fluted.glsl'

export default /* @__PURE__ */ define({
  name: 'Fluted',
  program,
  colors: ['#0a0d1e', '#f0401c', '#6a4bff', '#ffe3c2'],
  params: { flutes: [26, 6, 50], bend: [0.55, 0, 1.2], relief: [0.4, 0, 1] },
  step: 1,
  scale: 1,
  stretch: 6,
})
