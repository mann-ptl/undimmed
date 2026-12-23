import { define } from '../define.js'
import program from './eclipse.glsl'

export default /* @__PURE__ */ define({
  name: 'Eclipse',
  program,
  colors: ['#07080d', '#f0642a', '#fff1d6'],
  params: { radius: [0.3, 0.12, 0.45], reach: [1, 0.4, 2], flare: [0.6, 0, 1.5] },
  scale: 0.75,
})
