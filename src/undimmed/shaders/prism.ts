import { define } from '../define.js'
import program from './prism.glsl'

export default /* @__PURE__ */ define({
  name: 'Prism',
  program,
  colors: ['#050507', '#ff2b3a', '#2bff7a', '#3a55ff'],
  params: { split: [1, 0, 2.5], thickness: [1, 0.3, 3], swing: [1, 0, 2] },
  scale: 1,
})
