import { define } from '../define.js'
import program from './foliage.glsl'

export default /* @__PURE__ */ define({
  name: 'Foliage',
  program,
  colors: ['#f3ead2', '#4f6a5a'],
  params: { density: [0.85, 0.3, 1.4], blur: [0.03, 0, 0.12], breeze: [1, 0, 3] },
  grain: 0.4,
})
