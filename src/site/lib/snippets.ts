import { version } from '../../../package.json'
import config from '../../../site.config.js'
import { catalog, named, type Entry } from './catalog'
import { changed, defaults, type Tuning } from './settings'
import { toneOf } from './theme'

// An exact version: a site should only change when its owner changes it.
const SCRIPT = `<script\n  type="module"\n  src="https://cdn.jsdelivr.net/npm/undimmed@${version}/dist-lib/element.js"\n></script>`

function react(entry: Entry, tuning: Tuning) {
  const props = changed(entry, tuning).map(([key, value]) =>
    typeof value === 'number' ? `${key}={${value}}` : typeof value === 'string' ? `${key}="${value}"` : `${key}={[${value.map((c) => `'${c}'`).join(', ')}]}`,
  )
  const lines = [...props, `style={{ minHeight: '100svh' }}`]
  const open = lines.length > 1 ? `<${entry.name}\n      ${lines.join('\n      ')}\n    >` : `<${entry.name} ${lines[0]}>`
  return `import { ${entry.name} } from 'undimmed'

export function Hero() {
  return (
    ${open}
      <h1>Your headline</h1>
    </${entry.name}>
  )
}`
}

function tag(entry: Entry, tuning: Tuning, indent = '') {
  const attributes = [`shader="${entry.slug}"`, ...changed(entry, tuning).map(([key, value]) => `${key}="${typeof value === 'object' ? value.join(' ') : value}"`), `style="display: block; min-height: 100svh; background: ${tuning.colors[0]}"`]
  const open = `<undimmed-hero\n  ${attributes.join('\n  ')}\n>`
  return `${open}\n  <h1>Your headline</h1>\n</undimmed-hero>`.replace(/^/gm, indent)
}

export const ways = [
  ['prompt', 'AI agent'],
  ['react', 'React and Next.js'],
  ['html', 'HTML'],
  ['vue', 'Vue'],
  ['shadcn', 'shadcn'],
] as const
export type Way = (typeof ways)[number][0]

export function snippet(way: Way, entry: Entry, tuning = defaults(entry)): { label: string; code: string }[] {
  const install = { label: 'Terminal', code: 'npm install undimmed' }
  switch (way) {
    case 'prompt':
      return [{ label: 'Paste into Claude Code, Cursor, Codex or any coding agent', code: prompt(entry, tuning) }]
    case 'react':
      return [install, { label: 'Hero.tsx', code: react(entry, tuning) }]
    case 'html':
      return [{ label: 'index.html', code: `${SCRIPT}\n\n${tag(entry, tuning)}` }]
    case 'vue':
      return [install, { label: 'Hero.vue', code: `<script setup lang="ts">\nimport 'undimmed/element'\n</script>\n\n<template>\n${tag(entry, tuning, '  ')}\n</template>` }]
    case 'shadcn':
      return [
        { label: 'Terminal', code: `npx shadcn@latest add ${config.url}/r/${entry.slug}.json` },
        { label: 'Hero.tsx', code: react(entry, tuning).replace("'undimmed'", `'@/components/undimmed/${entry.slug}'`) },
      ]
  }
}

const textRule = (entry: Entry, colors: readonly string[]) =>
  toneOf(entry, colors) === 'dark'
    ? `This shader is dark. Set the text on it to near-white, such as #ffffff, and check it over the brightest parts. If any text is hard to read, put a gradient from ${colors[entry.dye[0]]} to transparent behind it.`
    : `This shader is light. Set the text on it to near-black, such as #111111, and check it over the darkest parts. If any text is hard to read, put a gradient from ${colors[entry.dye[0]]} to transparent behind it.`

const steps = (react: string, html: string, text: string) => `1. Look at the project first. Find the hero (the first full-width section of the landing page), the framework and the package manager.
2. Install the package with the project's own package manager, for example \`npm install undimmed\`. It has no other dependencies. For a page with no build step, use the script tag below instead.
3. Make the shader the hero's outer element. Move the existing headline, text and buttons inside it unchanged. Keep the section's semantics, ids and classes, but if it uses flexbox or grid, move those styles and the minimum height to a div inside the shader.

React or Next.js (no 'use client' or dynamic import needed):

\`\`\`tsx
${react}
\`\`\`

Any other framework or plain HTML. With a bundler, replace the script tag with \`import 'undimmed/element'\`:

\`\`\`html
${SCRIPT}

${html}
\`\`\`

4. Remove the hero's old background image, gradient or video so that it doesn't cover the shader.
5. ${text}
6. Don't add your own handling for reduced motion, off-screen pausing, missing GPUs or server rendering. The library already does all of these.
7. Run the app and check: a canvas is visible behind the text, the console has no errors, and the text is readable at 390px and at desktop width.`

/** Everything a coding agent needs to add this shader, with the visitor's settings baked in. */
export function prompt(entry: Entry, tuning = defaults(entry)) {
  const params = Object.entries(entry.params).map(([key, [value, min, max]]) => `- ${key}: ${min} to ${max}, default ${value}`)
  return `Add the "${entry.name}" animated background from Undimmed to the hero section of this web app.

${entry.name}: ${entry.about} Undimmed is an npm package of shader backgrounds that look the same with or without a GPU.

${steps(react(entry, tuning), tag(entry, tuning), textRule(entry, tuning.colors))}

Settings, if you need to tune it:
- colors: ${entry.colors.length} hex colors in this order: ${entry.colorNames.join(', ')}. Default ${entry.colors.join(' ')}
${params.join('\n')}
- speed: 1 is normal, 0 is a still image
- grain: 0 to 1, default ${entry.grain}

Full reference: ${config.url}/components/${entry.slug}.md`
}

/** For someone who hasn't picked a shader: the agent chooses. */
export function openPrompt() {
  const pick = named('Haze')
  return `Add an animated shader background from Undimmed to the hero section of this web app.

Undimmed is an npm package of shader backgrounds that look the same with or without a GPU. Read the page's copy and colors, then choose the shader that fits best:

${catalog.map((c) => `- ${c.name} (${c.tone}): ${c.about}`).join('\n')}

Tell me which one you chose and why. If the brand has its own colors, pass them with the \`colors\` setting. The order for each shader is at ${config.url}/components/<name>.md. The steps below use ${pick.name}; swap in your choice.

${steps(react(pick, defaults(pick)), tag(pick, defaults(pick)), 'Text must be readable. Use near-white text on shaders marked dark and near-black text on those marked light. If you change the background color, choose the text color to suit the new one. If any text is hard to read, put a gradient from the shader\'s first color to transparent behind it.')}

Full reference: ${config.url}/llms.txt`
}
