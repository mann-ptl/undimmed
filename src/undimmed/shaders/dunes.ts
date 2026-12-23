import { define } from '../define.js'
import program from './dunes.glsl'

export default /* @__PURE__ */ define({
  name: 'Dunes',
  program,
  colors: ['#f9dcb4', '#e79f70', '#74231f'],
  params: { height: [0.5, 0.1, 0.9], layers: [5, 2, 6], mist: [0.5, 0, 1] },
  scale: 1,
  stretch: 0.3,
  grain: 0.4,
})
