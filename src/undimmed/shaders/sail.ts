import { define } from '../define.js'
import program from './sail.glsl'

export default /* @__PURE__ */ define({
  name: 'Sail',
  program,
  colors: ['#fbf7f0', '#ffdf94', '#ff6a3d', '#b3124f'],
  params: { width: [1, 0.5, 1.6], folds: [1, 0.4, 2], streaks: [1, 0, 2] },
  scale: 1,
  grain: 0.15,
})
