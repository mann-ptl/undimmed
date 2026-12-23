// npm run test:parity: draws every shader on the GPU and in JS, and fails if they disagree.
import { collect } from './chrome.js'

const results = await collect('/test/parity.html')
console.table(results)
const bad = results.filter((r) => r.error || r.mean > 1 || r.offPercent > 0.5)
if (bad.length) console.error('Out of tolerance:', bad)
process.exit(bad.length ? 1 : 0)
