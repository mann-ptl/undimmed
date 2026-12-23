import { define } from '../define.js'
import program from './smoke.glsl'

export default /* @__PURE__ */ define({
  name: 'Smoke',
  program,
  colors: ['#ebe7df', '#17171c', '#ff4a1f'],
  params: { scale: [1, 0.5, 2.5], curl: [1, 0.2, 2], amount: [0.6, 0.2, 0.8] },
})
