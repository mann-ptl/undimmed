// npm start: serves dist/ with no dependencies. Any static host works too, but agents then get
// markdown only at the .md addresses, not by asking for it with an Accept header.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'

const types = {
  '.html': 'text/html', '.md': 'text/markdown', '.txt': 'text/plain', '.xml': 'application/xml', '.json': 'application/json',
  '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2',
}
const binary = new Set(['.png', '.jpg', '.woff2'])

// The whole site, a few megabytes, held in memory. A rebuild can't pull files out from under a
// running server, nothing outside dist/ can be reached, and each file is compressed only once.
const root = fileURLToPath(new URL('./dist', import.meta.url))
if (!existsSync(join(root, '404.html'))) throw new Error('dist/ is missing or incomplete. Run "npm run build" first.')
const files = new Map()
for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue
  const path = join(entry.parentPath, entry.name)
  const type = extname(path)
  const body = readFileSync(path)
  files.set(`/${relative(root, path).split(sep).join('/')}`, {
    type: (types[type] ?? 'application/octet-stream') + (binary.has(type) ? '' : '; charset=utf-8'),
    body,
    gzip: binary.has(type) ? undefined : gzipSync(body),
  })
}

/** True when the client ranks markdown above HTML. Browsers never ask for markdown. */
export function wantsMarkdown(accept = '') {
  const quality = (type) => {
    const part = accept.split(',').map((p) => p.trim().split(/\s*;\s*/)).find(([name]) => name.toLowerCase() === type)
    return part ? Number(part.find((p) => p.startsWith('q='))?.slice(2) ?? 1) : 0
  }
  const markdown = quality('text/markdown')
  return markdown > 0 && markdown >= quality('text/html')
}

export const server = createServer((request, response) => {
  const send = (status, headers = {}) => response.writeHead(status, {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'SAMEORIGIN',
    ...headers,
  })
  if (request.method !== 'GET' && request.method !== 'HEAD') return send(405, { Allow: 'GET, HEAD' }).end()

  let path, search
  try {
    const url = new URL(request.url, 'http://host')
    path = decodeURIComponent(url.pathname)
    search = url.search
  } catch {
    return send(400).end()
  }
  // One leading slash, or "//example.com/" would redirect to another site.
  if (path.length > 1 && path.endsWith('/')) return send(308, { Location: (encodeURI(path.replace(/^\/+/, '/').replace(/\/+$/, '')) || '/') + search }).end()

  const page = path === '/' ? '/index' : path
  const extension = wantsMarkdown(request.headers.accept) ? '.md' : '.html'
  const asset = extname(path) ? files.get(path) : undefined
  const found = asset ?? (page === '/404' ? undefined : files.get(page + extension))
  const file = found ?? files.get(`/404${extension}`)
  const headers = {
    'Content-Type': file.type,
    'Cache-Control': found && path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'public, max-age=0, must-revalidate',
    // The same address has two representations, so caches must keep them apart.
    Vary: asset ? 'Accept-Encoding' : 'Accept, Accept-Encoding',
  }
  if (found && !asset) headers.Link = `<${page}.md>; rel="alternate"; type="text/markdown", </llms.txt>; rel="describedby"; type="text/plain"`
  if (path.startsWith('/r/')) headers['Access-Control-Allow-Origin'] = '*'

  let { body } = file
  if (file.gzip && /\bgzip\b/.test(request.headers['accept-encoding'] ?? '')) {
    body = file.gzip
    headers['Content-Encoding'] = 'gzip'
  }
  send(found ? 200 : 404, { ...headers, 'Content-Length': body.length })
  response.end(request.method === 'HEAD' ? undefined : body)
})

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 3000)
  server.listen(port, () => console.log(`Undimmed is at http://localhost:${port}`))
}
