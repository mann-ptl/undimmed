import { define } from '../define.js'
import program from './dither.glsl'

export default /* @__PURE__ */ define({
  name: 'Dither',
  program,
  colors: ['#0d1b12', '#b8f58a', '#3f8f5f'],
  params: { radius: [0.33, 0.15, 0.48], tide: [0.75, 0, 1], spin: [1, 0, 4] },
  cell: 4,
  grain: 0,
})
