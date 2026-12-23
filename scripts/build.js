// npm run build: the client bundle, then every page as HTML and markdown, plus the files
// that search engines and agents look for. dist/ is complete and can be hosted anywhere.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'
import site from '../site.config.js'
import { registry } from './registry.js'

await build({ logLevel: 'warn' })
await build({ logLevel: 'warn', build: { ssr: 'src/site/server.tsx', outDir: 'dist-ssr', copyPublicDir: false } })
const server = await import(pathToFileURL('dist-ssr/server.js').href)

const write = (path, text) => {
  mkdirSync(dirname(`dist${path}`), { recursive: true })
  writeFileSync(`dist${path}`, text)
}

const font = readdirSync('dist/assets').find((file) => /latin-wdth-normal.*\.woff2$/.test(file) && !file.includes('latin-ext'))
const template = readFileSync('dist/index.html', 'utf8')
for (const page of [...server.pages, server.notFound]) {
  const { app, head, style } = await server.render(page)
  const html = template
    .replace('<html lang="en">', () => `<html lang="en" style="${style}">`)
    .replace('<!--head-->', () => `${font ? `<link rel="preload" href="/assets/${font}" as="font" type="font/woff2" crossorigin>\n    ` : ''}${head}`)
    .replace('<!--app-->', () => app)
  write(page.path === '/' ? '/index.html' : `${page.path}.html`, html)
  write(server.markdownPath(page.path), page.markdown)
}

const today = new Date().toISOString().slice(0, 10)
write('/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${server.pages.map((page) => `  <url><loc>${site.url}${page.path}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`)
write('/robots.txt', `# Search engines and AI agents are welcome.
User-agent: *
Allow: /

Sitemap: ${site.url}/sitemap.xml
`)
write('/llms.txt', server.llms)
write('/llms-full.txt', server.llmsFull)
for (const [name, json] of Object.entries(registry(server.catalog))) write(`/r/${name}.json`, JSON.stringify(json, null, 2))

rmSync('dist-ssr', { recursive: true })
console.log(`Built ${server.pages.length} pages for ${site.url}`)
