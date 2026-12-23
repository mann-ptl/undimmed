import { define } from '../define.js'
import program from './wash.glsl'

export default /* @__PURE__ */ define({
  name: 'Wash',
  program,
  colors: ['#ff5a36', '#ffb8d9', '#2438e0', '#fff3d0'],
  params: { softness: [1, 0.3, 2], drift: [1, 0, 3] },
  grain: 0.7,
})
