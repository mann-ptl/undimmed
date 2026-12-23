// npm run images -- <shader>: draws one shader's social image and measures its name. Run it after adding or changing one.
// npm run images: redraws everything, with the README's preview and the icons. Run it before a release.
// The results are committed, so a normal build doesn't need a browser.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { collect } from '../test/chrome.js'

const only = process.argv[2]
const { fits, files } = await collect(`/scripts/images.html${only ? `?only=${encodeURIComponent(only)}` : ''}`)
if (!Object.keys(files).length) {
  console.error(`There is no "${only}" in src/site/lib/catalog.ts.`)
  process.exit(1)
}
const all = { ...(only && JSON.parse(readFileSync('src/site/lib/fits.json', 'utf8'))), ...fits }
// Sorted, so shaders added in separate pull requests land on different lines.
const sorted = Object.fromEntries(Object.keys(all).sort().map((name) => [name, all[name]]))
writeFileSync('src/site/lib/fits.json', JSON.stringify(sorted, null, 2) + '\n')
mkdirSync('public/og', { recursive: true })
for (const [name, data] of Object.entries(files)) writeFileSync(`public/${name}`, Buffer.from(data.split(',')[1], 'base64'))
console.log(`Wrote ${Object.keys(files).join(', ')} and ${Object.keys(fits).length} title widths.`)
