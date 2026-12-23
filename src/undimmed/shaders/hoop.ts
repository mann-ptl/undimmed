import { define } from '../define.js'
import program from './hoop.glsl'

export default /* @__PURE__ */ define({
  name: 'Hoop',
  program,
  colors: ['#f3eee6', '#ef5a3c', '#f6a6b8', '#3d57d6'],
  params: { size: [1, 0.5, 1.6], width: [1, 0.3, 2.5], spread: [1, 0.3, 2], softness: [1, 0, 2.5] },
  scale: 1,
  grain: 0.3,
})
