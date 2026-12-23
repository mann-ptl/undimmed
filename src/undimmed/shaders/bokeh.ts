import { define } from '../define.js'
import program from './bokeh.glsl'

export default /* @__PURE__ */ define({
  name: 'Bokeh',
  program,
  colors: ['#0b1020', '#ffa53d', '#ff4d6d'],
  params: { size: [1, 0.6, 2], density: [0.7, 0.2, 1], drift: [1, 0, 4] },
  scale: 0.75,
})
