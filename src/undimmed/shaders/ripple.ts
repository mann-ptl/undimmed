import { define } from '../define.js'
import program from './ripple.glsl'

export default /* @__PURE__ */ define({
  name: 'Ripple',
  program,
  colors: ['#2f6076', '#9fc3cc', '#ffffff'],
  params: { rings: [34, 12, 60], contrast: [1, 0.3, 2], gap: [0.45, 0, 0.9] },
})
