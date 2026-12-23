import { define } from '../define.js'
import program from './bloom.glsl'

export default /* @__PURE__ */ define({
  name: 'Bloom',
  program,
  colors: ['#04043a', '#1f35ff', '#f4e9ff'],
  params: { spread: [1, 0.6, 1.6], width: [1, 0.5, 1.8], turn: [1, 0, 4] },
  scale: 0.75,
  grain: 0.55,
})
