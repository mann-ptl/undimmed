// npm run test:site: builds the site, serves it, and repeats the checks that search engines and
// is-agentic.com make. After launch, run the real one: npx is-agentic <your domain>
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { posix } from 'node:path'
import { after, before, test } from 'node:test'
import site from '../site.config.js'
import { server, wantsMarkdown } from '../server.js'

let origin
before(() => new Promise((done) => server.listen(0, () => done((origin = `http://localhost:${server.address().port}`)))))
after(() => server.close())
const get = (path, accept = 'text/html', agent = 'node') => fetch(origin + path, { headers: { accept, 'user-agent': agent }, redirect: 'manual' })
const local = (url) => url.replace(site.url, '') || '/'
const text = (html) => html.replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
const paths = async () => [...(await (await get('/sitemap.xml')).text()).matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => local(m[1]))

test('markdown is chosen only when asked for', () => {
  assert.equal(wantsMarkdown('text/markdown'), true)
  assert.equal(wantsMarkdown('text/markdown, text/html;q=0.8'), true)
  assert.equal(wantsMarkdown('text/html, text/markdown;q=0.5'), false)
  assert.equal(wantsMarkdown('text/markdown;q=0'), false)
  assert.equal(wantsMarkdown('text/html,application/xhtml+xml,*/*;q=0.8'), false)
  assert.equal(wantsMarkdown('*/*'), false)
  assert.equal(wantsMarkdown(undefined), false)
})

test('every page is complete without JavaScript', async () => {
  const seen = { title: new Set(), description: new Set() }
  for (const path of await paths()) {
    const response = await get(path)
    assert.equal(response.status, 200, path)
    assert.match(response.headers.get('vary'), /Accept\b/)
    const html = await response.text()
    const body = html.slice(html.indexOf('<body>'))
    const words = text(body)
    assert.ok(!words.includes('There is no page at this address'), `${path} is in the sitemap but has no route`)
    assert.ok(words.length >= 500, `${path} has ${words.length} characters of text`)
    assert.ok(words.length / html.length >= 0.05, `${path} is ${((100 * words.length) / html.length).toFixed(1)}% text`)

    const levels = [...body.matchAll(/<h([1-6])[ >]/g)].map((m) => Number(m[1]))
    assert.equal(levels.filter((l) => l === 1).length, 1, `${path} needs one h1`)
    levels.reduce((previous, level) => (assert.ok(level <= previous + 1, `${path} skips from h${previous} to h${level}`), level), 0)

    const title = html.match(/<title>(.*?)<\/title>/)[1]
    const description = html.match(/name="description" content="(.*?)"/)[1]
    assert.ok(title.length <= 70, `${path} title is ${title.length} characters`)
    assert.ok(description.length >= 50 && description.length <= 165, `${path} description is ${description.length} characters`)
    for (const [key, value] of Object.entries({ title, description })) {
      assert.ok(!seen[key].has(value), `${path} repeats a ${key}`)
      seen[key].add(value)
    }
    assert.equal(html.match(/rel="canonical" href="(.*?)"/)[1], site.url + path)
    for (const tag of ['og:title', 'og:description', 'og:type', 'og:url', 'og:image']) assert.ok(html.includes(`property="${tag}"`), `${path} ${tag}`)
    const image = await get(local(html.match(/og:image" content="(.*?)"/)[1]))
    assert.equal(image.headers.get('content-type'), 'image/jpeg')
    for (const [, json] of html.matchAll(/ld\+json">(.*?)<\/script>/g)) assert.equal(JSON.parse(json)['@context'], 'https://schema.org')
  }
})

test('every internal link and asset exists', async () => {
  const links = new Set()
  for (const path of await paths()) for (const [, link] of (await (await get(path)).text()).matchAll(/(?:href|src)="(\/[^"#]*)/g)) links.add(link)
  for (const file of ['/llms.txt', '/llms-full.txt', '/index.md']) {
    for (const [, link] of (await (await get(file)).text()).matchAll(/\]\((.*?)\)/g)) if (link.startsWith(site.url) || link.startsWith('/')) links.add(local(link))
  }
  assert.ok(links.size > 40)
  for (const link of links) assert.equal((await get(link)).status, 200, link)
})

test('agents get markdown from the same address', async () => {
  for (const path of await paths()) {
    const response = await get(path, 'text/markdown')
    assert.equal(response.status, 200)
    assert.match(response.headers.get('content-type'), /^text\/markdown/)
    assert.match(response.headers.get('vary'), /Accept\b/)
    const markdown = await response.text()
    assert.match(markdown, /^# /, path)
    const twin = await get(path === '/' ? '/index.md' : `${path}.md`)
    assert.equal(await twin.text(), markdown)
  }
})

test('missing pages are real 404s that help', async () => {
  const html = await get('/components/nope')
  assert.equal(html.status, 404)
  assert.match(await html.text(), /noindex/)
  const markdown = await get('/components/nope', 'text/markdown')
  assert.equal(markdown.status, 404)
  assert.match(markdown.headers.get('content-type'), /^text\/markdown/)
  assert.match(await markdown.text(), /llms\.txt/)
})

test('crawlers and assistants are not blocked', async () => {
  assert.doesNotMatch(await (await get('/robots.txt')).text(), /Disallow: \//)
  for (const agent of ['Googlebot', 'ChatGPT-User', 'OAI-SearchBot', 'Claude-User', 'PerplexityBot']) assert.equal((await get('/', 'text/html', agent)).status, 200)
  assert.match(await (await get('/llms.txt')).text(), /## When to use/)
})

test('nothing outside dist can be read', async () => {
  for (const path of ['/..%2fpackage.json', '/%2e%2e/server.js', '/assets/..%2f..%2fserver.js', '/%00']) assert.ok([400, 404].includes((await get(path)).status), path)
  const redirect = await get('//example.com/')
  assert.ok(!redirect.headers.get('location')?.startsWith('//'))
  assert.equal((await get('/docs/')).headers.get('location'), '/docs')
  assert.equal((await get('/docs/?a=1')).headers.get('location'), '/docs?a=1')
})

test('every copied component contains the files it imports', () => {
  const items = readdirSync('dist/r').filter((name) => name !== 'registry.json')
  assert.ok(items.length > 0)
  for (const item of items) {
    const { files } = JSON.parse(readFileSync(`dist/r/${item}`, 'utf8'))
    const targets = files.map((file) => file.target)
    for (const { target, content } of files) {
      assert.doesNotMatch(content, /\.glsl['"]/, `${item}: ${target} imports a shader source`)
      for (const [, path] of content.matchAll(/(?:from |import\()['"](\.[^'"]+)['"]/g)) {
        const wanted = posix.join(posix.dirname(target), path)
        assert.ok(['.ts', '.tsx', '.js'].some((type) => targets.includes(wanted + type)), `${item}: ${target} imports ${path}, which is not included`)
      }
    }
  }
})

test('copied components pass type checking after shadcn strips their leading comments', () => {
  const root = mkdtempSync('dist/types-') // inside the project, to find React's types
  try {
    for (const item of readdirSync('dist/r').filter((name) => name !== 'registry.json')) {
      for (const { target, content } of JSON.parse(readFileSync(`dist/r/${item}`, 'utf8')).files) {
        mkdirSync(posix.dirname(`${root}/${target}`), { recursive: true })
        writeFileSync(`${root}/${target}`, content.replace(/^(\s*\/\/.*\n)+/, ''))
      }
    }
    const compilerOptions = { target: 'ES2022', lib: ['ES2023', 'DOM', 'DOM.Iterable'], module: 'ESNext', moduleResolution: 'bundler', jsx: 'react-jsx', strict: true, noUnusedLocals: true, noUnusedParameters: true, skipLibCheck: true, noEmit: true, types: [] }
    writeFileSync(`${root}/tsconfig.json`, JSON.stringify({ compilerOptions, include: ['components'] }))
    const { status, stdout, stderr } = spawnSync(process.execPath, ['node_modules/typescript/bin/tsc', '-p', root], { encoding: 'utf8' })
    assert.equal(status, 0, stdout + stderr)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('the README, which npm shows on its own, links to the docs at the public address', () => {
  assert.ok(readFileSync('README.md', 'utf8').includes(`](${site.url}/docs)`))
})

test('script tags name the current version exactly', () => {
  const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
  for (const file of ['README.md', 'dist/docs.md', 'dist/index.md', 'dist/components/haze.md', 'dist/llms-full.txt']) {
    const found = [...readFileSync(file, 'utf8').matchAll(/npm\/undimmed@([^/]+)\//g)].map((m) => m[1])
    assert.ok(found.length, `${file} has no script tag`)
    for (const pinned of found) assert.equal(pinned, version, `${file} should use undimmed@${version}`)
  }
})

test('the build keeps light and dark colors working', () => {
  // The minifier rewrites light-dark() into variables that stay empty here, because color-scheme is set on <html>.
  for (const file of readdirSync('dist/assets').filter((name) => name.endsWith('.css')))
    assert.ok(!readFileSync(`dist/assets/${file}`, 'utf8').includes('--lightningcss'), `${file}: use CanvasText instead of light-dark()`)
})
