import { define } from '../define.js'
import program from './chrome.glsl'

export default /* @__PURE__ */ define({
  name: 'Chrome',
  program,
  colors: ['#08090c', '#6d7a90', '#f6f8ff', '#4a6cff'],
  params: { scale: [1, 0.4, 2.5], flow: [1, 0, 1.6], bands: [1.4, 0.4, 3] },
  scale: 1,
  grain: 0.15,
})
