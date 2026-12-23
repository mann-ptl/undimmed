import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, normalizePath, type Plugin } from 'vite'
import { marked } from 'marked'
import site from './site.config.js'
import { compileLib, compileModule } from './src/undimmed/compile.js'

// Vite's ids use forward slashes, on Windows too.
const at = (path: string) => normalizePath(fileURLToPath(new URL(path, import.meta.url)))
const shaderNames = readdirSync(at('./src/undimmed/shaders')).filter((file) => file.endsWith('.ts')).map((file) => file.slice(0, -3))
const lib = at('./src/undimmed/shaders/lib.glsl')

/** Compiles `.glsl` imports to a GLSL string plus a JS renderer. `?raw` imports are left alone. */
const shaders: Plugin = {
  name: 'undimmed-shaders',
  enforce: 'pre',
  load(id) {
    if (!id.endsWith('.glsl')) return
    const source = readFileSync(id, 'utf8')
    return { code: id === lib ? compileLib(source) : compileModule(source, lib), map: null, moduleType: 'js' }
  },
}

/** Turns `content/*.md` into HTML at build time, so no markdown parser ships to the browser. */
const content: Plugin = {
  name: 'undimmed-content',
  enforce: 'pre',
  load(id) {
    if (!id.endsWith('.md')) return
    const markdown = readFileSync(id, 'utf8')
      .split('\n')
      .filter((line) => !(line.includes('{repo}') && !site.repo) && !(line.includes('{email}') && !site.email))
      .join('\n')
      .replaceAll('{repo}', site.repo)
      .replaceAll('{email}', site.email)
      .replaceAll('https://undimmed.dev', site.url)
    const names: Record<string, string> = { sh: 'Terminal', tsx: 'React', html: 'HTML', vue: 'Vue', js: 'JavaScript' }
    const headings: { id: string; text: string }[] = []
    const blocks: object[] = []
    for (const token of marked.lexer(markdown)) {
      if (token.type === 'code') {
        blocks.push({ code: token.text, label: names[token.lang ?? ''] ?? token.lang })
        continue
      }
      let html = marked.parser([token]).replace(/(\w)&#39;(\w)/g, '$1’$2').replaceAll('<code>', '<code translate="no">')
      if (token.type === 'heading' && token.depth === 2) {
        const id = token.text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
        headings.push({ id, text: token.text.replace("'", '’') })
        html = html.replace('<h2>', `<h2 id="${id}">`)
      }
      if (token.type === 'table') html = `<div class="scroll" tabindex="0" role="region" aria-label="Table">${html}</div>`
      const last = blocks.at(-1) as { html?: string } | undefined
      if (last?.html !== undefined) last.html += html
      else blocks.push({ html })
    }
    return { code: `export default ${JSON.stringify({ markdown, blocks, headings })}`, map: null, moduleType: 'js' }
  },
}

export default defineConfig(({ mode }) => ({
  plugins: [shaders, content, react()],
  publicDir: mode === 'lib' ? false : 'public',
  resolve: { alias: { undimmed: at('./src/undimmed/index.ts') } },
  build:
    mode === 'lib'
      ? {
          outDir: 'dist-lib',
          lib: {
            entry: {
              index: at('./src/undimmed/index.ts'),
              dom: at('./src/undimmed/dom.ts'),
              element: at('./src/undimmed/element.ts'),
              ...Object.fromEntries(shaderNames.map((name) => [`shaders/${name}`, at(`./src/undimmed/shaders/${name}.ts`)])),
            },
            formats: ['es'],
          },
          rollupOptions: {
            external: [/^react/],
            // Next.js needs the directive on the entry that holds the components.
            output: { banner: (chunk) => (chunk.name === 'index' ? "'use client'" : ''), chunkFileNames: 'chunks/[name]-[hash].js' },
          },
        }
      : { outDir: 'dist' },
}))
