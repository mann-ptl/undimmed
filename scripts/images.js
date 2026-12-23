// npm run images: redraws public/og, public/preview.jpg, the icons and src/site/lib/fits.json. Run it after adding or
// changing a shader. The results are committed, so a normal build doesn't need a browser.
import { mkdirSync, writeFileSync } from 'node:fs'
import { collect } from '../test/chrome.js'

const { fits, files } = await collect('/scripts/images.html')
writeFileSync('src/site/lib/fits.json', JSON.stringify(fits, null, 2) + '\n')
mkdirSync('public/og', { recursive: true })
for (const [name, data] of Object.entries(files)) writeFileSync(`public/${name}`, Buffer.from(data.split(',')[1], 'base64'))
console.log(`Wrote ${Object.keys(files).length} images and ${Object.keys(fits).length} title widths.`)
