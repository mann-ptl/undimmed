import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { createStaticHandler, createStaticRouter, StaticRouterProvider, type StaticHandlerContext } from 'react-router'
import config from '../../site.config.js'
import { catalog } from './lib/catalog'
import { markdownPath, type Page } from './lib/sitemap'
import { routes } from './routes'
import { dye } from './lib/theme'

export { llms, llmsFull, markdownPath, notFound, pages } from './lib/sitemap'
export { catalog }

const handler = createStaticHandler(routes)
const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** Everything a page needs to be complete before any script runs. */
export async function render(page: Page) {
  const context = (await handler.query(new Request(config.url + page.path))) as StaticHandlerContext
  const app = renderToString(
    <StrictMode>
      <StaticRouterProvider router={createStaticRouter(handler.dataRoutes, context)} context={context} hydrate={false} />
    </StrictMode>,
  )
  const missing = page.path === '/404'
  const canonical = config.url + (page.path === '/' ? '/' : page.path)
  const colors = dye(page.entry, page.entry.colors)
  const meta = (key: 'name' | 'property', name: string, content: string) => `<meta ${key}="${name}" content="${escape(content)}">`
  const head = [
    `<title>${escape(page.title)}</title>`,
    meta('name', 'description', page.description),
    ...(missing
      ? [meta('name', 'robots', 'noindex')]
      : [
          `<link rel="canonical" href="${canonical}">`,
          `<link rel="alternate" type="text/markdown" href="${config.url}${markdownPath(page.path)}">`,
          meta('name', 'robots', 'index, follow, max-image-preview:large'),
        ]),
    meta('name', 'theme-color', page.entry.colors[page.entry.dye[0]]),
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', 'Undimmed'),
    meta('property', 'og:title', page.title),
    meta('property', 'og:description', page.description),
    meta('property', 'og:url', canonical),
    meta('property', 'og:image', page.image),
    meta('property', 'og:image:width', '1200'),
    meta('property', 'og:image:height', '630'),
    meta('property', 'og:image:alt', `${page.entry.name} shader background: ${page.entry.about}`),
    meta('name', 'twitter:card', 'summary_large_image'),
    ...(page.data.length ? [`<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': page.data }).replace(/</g, '\\u003c')}</script>`] : []),
  ].join('\n    ')
  const style = `--ground:${colors['--ground']};--ink:${colors['--ink']};color-scheme:${page.entry.tone}`
  return { app, head, style }
}
