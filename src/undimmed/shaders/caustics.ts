import { define } from '../define.js'
import program from './caustics.glsl'

export default /* @__PURE__ */ define({
  name: 'Caustics',
  program,
  colors: ['#033247', '#0793a8', '#dcfff2'],
  params: { scale: [1, 0.5, 2], brightness: [1, 0.3, 2], depth: [0.7, 0, 1] },
})
