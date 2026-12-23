import { define } from '../define.js'
import program from './lava.glsl'

export default /* @__PURE__ */ define({
  name: 'Lava',
  program,
  colors: ['#0c0203', '#d21404', '#ff7a12', '#ffe9a8'],
  params: { size: [1, 0.5, 1.6], heat: [1, 0.6, 1.8], rise: [1, 0, 3] },
  scale: 0.75,
  grain: 0.5,
})
