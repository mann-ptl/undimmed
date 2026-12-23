import { define } from '../define.js'
import program from './silk.glsl'

export default /* @__PURE__ */ define({
  name: 'Silk',
  program,
  colors: ['#1d0208', '#c40d2c', '#ffb09a'],
  params: { scale: [1, 0.4, 2.5], folds: [1.3, 0.6, 3], sheen: [0.7, 0, 1.4] },
})
