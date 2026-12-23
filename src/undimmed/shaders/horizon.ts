import { define } from '../define.js'
import program from './horizon.glsl'

export default /* @__PURE__ */ define({
  name: 'Horizon',
  program,
  colors: ['#03050c', '#2f6bff', '#fff0dc'],
  params: { curve: [1, 0.4, 2.4], glowing: [1, 0.4, 2], level: [0.2, 0.05, 0.6] },
  scale: 0.75,
  grain: 0.4,
})
