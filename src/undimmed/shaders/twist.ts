import { define } from '../define.js'
import program from './twist.glsl'

export default /* @__PURE__ */ define({
  name: 'Twist',
  program,
  colors: ['#0b0807', '#ff8748', '#8c2f1b', '#fff0dc'],
  params: { threads: [14, 6, 24], twist: [1, 0.3, 2], width: [1, 0.5, 1.5] },
  scale: 1,
  step: 1,
  boost: 4,
  grain: 0.35,
})
