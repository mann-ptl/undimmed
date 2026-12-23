import { define } from '../define.js'
import program from './aurora.glsl'

export default /* @__PURE__ */ define({
  name: 'Aurora',
  program,
  colors: ['#051320', '#3df5a0', '#8a4bff'],
  params: { height: [1, 0.4, 2], rays: [0.8, 0, 1], drift: [1, 0, 3] },
})
