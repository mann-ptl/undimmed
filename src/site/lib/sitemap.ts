import config from '../../../site.config.js'
import about from '../../../content/about.md'
import contact from '../../../content/contact.md'
import docs from '../../../content/docs.md'
import privacy from '../../../content/privacy.md'
import type article from '*.md'
import { catalog, named, type Entry } from './catalog'
import { table } from './settings'
import { prompt, snippet, ways } from './snippets'

// One list of pages. The router, the page heads, the sitemap, llms.txt and the markdown twins
// all come from it, so a page can't exist in one and be missing from another.
export interface Page {
  path: string
  title: string
  description: string
  image: string
  /** Page colors before any script runs. */
  entry: Entry
  markdown: string
  /** Set on pages that are just text from content/. The router draws these with Article. */
  article?: typeof article
  data: object[]
}

const { url, repo, email } = config
const name = 'Undimmed'
export const hasContact = !!(repo || email)

const publisher = {
  '@type': 'Organization',
  '@id': `${url}/#organization`,
  name,
  url,
  logo: `${url}/icon-512.png`,
  description: 'The open-source project behind Undimmed, a library of shader backgrounds for the web.',
  ...(repo && { sameAs: [repo] }),
  ...(email && { email, contactPoint: { '@type': 'ContactPoint', contactType: 'technical support', email } }),
}

const software = {
  '@type': 'SoftwareApplication',
  '@id': `${url}/#software`,
  name,
  url,
  applicationCategory: 'DeveloperApplication',
  operatingSystem: 'Any',
  description: 'Animated hero shader backgrounds for React and any web app. They look the same with or without a GPU.',
  keywords: 'shader background, animated hero background, React shader components, WebGL background, no GPU fallback',
  license: 'https://opensource.org/license/mit',
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
  publisher: { '@id': publisher['@id'] },
}

const crumbs = (...trail: [string, string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: trail.map(([label, path], i) => ({ '@type': 'ListItem', position: i + 1, name: label, item: url + path })),
})

const list = catalog.map((c) => `- [${c.name}](${url}/components/${c.slug}.md): ${c.kind}, ${c.tone}. ${c.about}`).join('\n')

const whenToUse = `## When to use Undimmed

Use it when someone wants an animated, shader-style or WebGL background behind a hero section, landing page, login screen or banner, and it has to work for every visitor, including people on machines without a GPU. It fits React, Next.js, Vue, Svelte, Astro, Angular, WordPress, Webflow and plain HTML.

Don't use it for 3D models, image filters, data visualization, video effects or scroll-driven scenes. Use three.js or a similar library for those.`

const home = `# Undimmed: hero shaders that don't need a GPU

Undimmed is a free, MIT-licensed npm package with ${catalog.length} animated shader backgrounds for React and any other web app. Each one runs on WebGL or in plain JavaScript and draws the same picture.

${whenToUse}

## Install

${snippet('react', named('Haze')).map((s) => `\`\`\`${s.label === 'Terminal' ? 'sh' : 'tsx'}\n${s.code}\n\`\`\``).join('\n\n')}

Without a framework:

\`\`\`html
${snippet('html', named('Haze'))[0].code}
\`\`\`

## Components

${list}

## How it behaves

- All shaders on a page share one WebGL context.
- Off-screen shaders stop drawing and free their memory.
- On slow machines the resolution drops first, then the frame rate.
- Visitors who prefer reduced motion get one still frame.

## More

- [Documentation](${url}/docs.md)
- [Every page, for agents](${url}/llms.txt)
`

function component(c: Entry) {
  const rows = table(c).map(({ name, value, accepts }) => `| ${name} | ${value} | ${accepts} |`)
  const code = ways.slice(1).map(([way, label]) => `### ${label}\n\n${snippet(way, c).map((s) => `${s.label}:\n\n\`\`\`\n${s.code}\n\`\`\``).join('\n\n')}`)
  return `# ${c.name}: ${c.kind.toLowerCase()}

${c.about} ${c.detail}

This is a ${c.tone} background, so put ${c.tone === 'dark' ? 'near-white' : 'near-black'} text on it. If you change the background color, choose the text color to suit the new one.

## Use it

${code.join('\n\n')}

## Settings

| Setting | Default | Accepts |
| --- | --- | --- |
${rows.join('\n')}

## Prompt for a coding agent

~~~text
${prompt(c)}
~~~

## Shader source

\`\`\`glsl
${c.source.trimEnd()}
\`\`\`
`
}

const og = (slug: string) => `${url}/og/${slug}.jpg`
const describe = (markdown: string) => markdown.split('\n\n')[1].replace(/\s+/g, ' ')

export const pages: Page[] = [
  {
    path: '/',
    title: 'Undimmed: animated hero shader backgrounds, no GPU needed',
    description: `${catalog.length} free shader backgrounds for React and any web app. They run on WebGL or plain JavaScript and look the same on machines without a GPU.`,
    image: og('home'),
    entry: catalog[0],
    markdown: home,
    data: [publisher, software, { '@type': 'WebSite', '@id': `${url}/#website`, name, url, publisher: { '@id': publisher['@id'] } }],
  },
  {
    path: '/components',
    title: `${catalog.length} animated shader backgrounds for React and HTML | Undimmed`,
    description: 'Browse every Undimmed background: fluted glass, liquid metal, smoke, aurora, dither, grainy gradients and more. Free to copy and use.',
    image: og('home'),
    entry: catalog[0],
    markdown: `# Undimmed components\n\n${catalog.length} animated backgrounds. Open one for its code, settings and a prompt for coding agents.\n\n${list}\n`,
    data: [
      crumbs(['Home', '/'], ['Components', '/components']),
      { '@type': 'ItemList', itemListElement: catalog.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, url: `${url}/components/${c.slug}` })) },
    ],
  },
  ...catalog.map((c) => ({
    path: `/components/${c.slug}`,
    title: `${c.name}: ${c.kind.toLowerCase()} for React and HTML | Undimmed`,
    description: `${c.about} A free animated ${c.kind.toLowerCase()} for React, Vue, HTML and more, with or without a GPU.`,
    image: og(c.slug),
    entry: c,
    markdown: component(c),
    data: [
      crumbs(['Home', '/'], ['Components', '/components'], [c.name, `/components/${c.slug}`]),
      {
        '@type': 'SoftwareSourceCode',
        name: `Undimmed ${c.name}`,
        description: `${c.about} ${c.detail}`,
        url: `${url}/components/${c.slug}`,
        image: og(c.slug),
        programmingLanguage: ['TypeScript', 'GLSL'],
        license: 'https://opensource.org/license/mit',
        isPartOf: { '@id': software['@id'] },
        ...(repo && { codeRepository: repo }),
      },
    ],
  })),
  {
    path: '/docs',
    title: 'Undimmed docs: install shader backgrounds in any web app',
    description: 'How to add Undimmed to React, Next.js, Vue, Svelte, Angular, WordPress or plain HTML, with every setting explained.',
    image: og('home'),
    entry: named('Silk'),
    article: docs,
    markdown: docs.markdown,
    data: [crumbs(['Home', '/'], ['Docs', '/docs']), { '@type': 'TechArticle', headline: 'Undimmed docs', description: describe(docs.markdown), url: `${url}/docs`, publisher: { '@id': publisher['@id'] } }],
  },
  {
    path: '/about',
    title: 'About Undimmed, the shader library that works without a GPU',
    description: 'Why Undimmed exists, how one shader runs on both WebGL and plain JavaScript, and what the MIT license lets you do.',
    image: og('home'),
    entry: named('Dunes'),
    article: about,
    markdown: about.markdown,
    data: [{ '@type': 'AboutPage', name: 'About Undimmed', url: `${url}/about`, mainEntity: { '@id': publisher['@id'] } }, publisher],
  },
  {
    path: '/privacy',
    title: 'Privacy | Undimmed',
    description: 'What the Undimmed website and library do with data: no cookies, no analytics, no tracking.',
    image: og('home'),
    entry: named('Ripple'),
    article: privacy,
    markdown: privacy.markdown,
    data: [],
  },
  ...(hasContact
    ? [{
        path: '/contact',
        title: 'Contact | Undimmed',
        description: 'How to report a problem with Undimmed, ask a question or suggest a shader.',
        image: og('home'),
        entry: named('Foliage'),
        article: contact,
    markdown: contact.markdown,
        data: [{ '@type': 'ContactPage', name: 'Contact Undimmed', url: `${url}/contact`, mainEntity: { '@id': publisher['@id'] } }, publisher],
      }]
    : []),
]

export const notFound: Page = {
  path: '/404',
  title: 'Page not found | Undimmed',
  description: 'There is no page at this address.',
  image: og('home'),
  entry: named('Eclipse'),
  markdown: `# Page not found

There is no Undimmed page at this address. Try one of these:

- [All components](${url}/components.md)
- [Documentation](${url}/docs.md)
- [Every page, for agents](${url}/llms.txt)
- [Sitemap](${url}/sitemap.xml)
`,
  data: [],
}

export const pageAt = (path: string) => pages.find((page) => page.path === (path.replace(/\/+$/, '') || '/')) ?? notFound
export const markdownPath = (path: string) => (path === '/' ? '/index.md' : `${path}.md`)

export const llms = `# Undimmed

> ${catalog.length} free animated shader backgrounds for React and any web app. They look the same with or without a GPU. Install with \`npm install undimmed\`. MIT license.

${whenToUse}

## How to use it

1. Pick a component below by mood and tone. Dark ones need near-white text on top, light ones near-black. If you change the background color, choose the text color to suit the new one.
2. Read its page for the code, the settings and the color order.
3. Wrap the existing hero content in it. Don't add your own fallback, reduced-motion or server-rendering code. The library does those.

There is no API key, account or paid tier. Every page on this site is also available as markdown: add \`.md\` to its address, or send \`Accept: text/markdown\`.

## Docs

- [Documentation](${url}/docs.md): install in React, Next.js, Vue, Svelte, Angular, plain HTML, and every shared setting
- [Everything in one file](${url}/llms-full.txt)
- [About](${url}/about.md)

## Components

${list}

## Machine-readable

- [Component registry](${url}/r/registry.json): shadcn-compatible, with the full source of each component at \`${url}/r/<name>.json\`
- [Sitemap](${url}/sitemap.xml)
${repo ? `- [Source code](${repo})\n` : ''}`

export const llmsFull = [home, docs.markdown, ...catalog.map(component)].join('\n\n---\n\n')
