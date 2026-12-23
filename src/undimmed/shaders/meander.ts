import { define } from '../define.js'
import program from './meander.glsl'

export default /* @__PURE__ */ define({
  name: 'Meander',
  program,
  colors: ['#12433a', '#e8623c', '#f0b843', '#7fae97', '#f8efdc'],
  params: { size: [1, 0.6, 1.8], width: [1, 0.5, 1.8], bends: [0.9, 0, 1], flow: [1, 0, 3] },
  scale: 1,
  step: 2,
  grain: 0.25,
})
