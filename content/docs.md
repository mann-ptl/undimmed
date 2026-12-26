# Undimmed docs

Undimmed draws animated shader backgrounds behind your content. Install one package, wrap your hero section, and you are done. There is no account, API key or build step.

## Install

```sh
npm install undimmed
```

The package has no dependencies. React is optional, and only needed if you use the React components.

## React

Every shader is a component. It renders a `div`, puts your children on top, and accepts any `div` prop.

```tsx
import { Haze } from 'undimmed'

export function Hero() {
  return (
    <Haze style={{ minHeight: '100svh' }}>
      <h1>Your headline</h1>
    </Haze>
  )
}
```

Only the shaders you import end up in your bundle.

## Next.js

The same code works in the App Router and the Pages Router. The package is already marked as client code, and it renders safely on the server, so you don't need `'use client'` or a dynamic import.

```tsx
// app/page.tsx
import { Haze } from 'undimmed'

export default function Page() {
  return (
    <Haze style={{ minHeight: '100svh' }}>
      <h1>Your headline</h1>
    </Haze>
  )
}
```

## Plain HTML

This works in any page you can add a script tag to, including WordPress, Webflow and Shopify. Each shader downloads only when a tag names it.

```html
<script
  type="module"
  src="https://cdn.jsdelivr.net/npm/undimmed@1.1.0/dist-lib/element.js"
></script>

<undimmed-hero
  shader="haze"
  style="display: block; min-height: 100svh; background: #070d12"
>
  <h1>Your headline</h1>
</undimmed-hero>
```

The address names an exact version, so your page never changes on its own. To update, change the number.

Attributes have the same names as the React props. Separate colors with spaces, and change attributes at any time to update the picture.

```html
<undimmed-hero
  shader="haze"
  colors="#070d12 #ff9d45 #2fb4d6"
  speed="0.5"
  spread="0.2"
>
```

## Vue

```vue
<script setup lang="ts">
import 'undimmed/element'
</script>

<template>
  <undimmed-hero
    shader="haze"
    style="display: block; min-height: 100svh; background: #070d12"
  >
    <h1>Your headline</h1>
  </undimmed-hero>
</template>
```

Tell Vue that the tag is a custom element, so it doesn't look for a component with that name.

```js
// vite.config.js
vue({
  template: {
    compilerOptions: {
      isCustomElement: (tag) => tag === 'undimmed-hero',
    },
  },
})
```

## Svelte, Astro and Angular

Import the element once and use the tag. In Angular, add `CUSTOM_ELEMENTS_SCHEMA` to the component that uses it.

```js
import 'undimmed/element'
```

## Any other JavaScript

`attach` draws a shader behind the contents of an element you already have. The React components and the HTML tag are both built on it.

```js
import { attach } from 'undimmed/dom'
import haze from 'undimmed/shaders/haze'

const background = attach(document.querySelector('.hero'), haze, { speed: 0.5 })

background.update({ speed: 1 }) // replaces the settings
background.remove() // cleans up
```

In TypeScript, write `document.querySelector<HTMLElement>('.hero')!`, because `attach` doesn't accept `null`.

## Copy the source instead

If you use shadcn/ui and would rather own the code, add a shader as source files. They have no dependency on the package.

```sh
npx shadcn@latest add https://undimmed.dev/r/haze.json
```

If you added a shader before and your build reports type errors in `lib.ts` or a `.program.ts` file, delete those files and add the shader again.

## Settings

Every shader accepts these. Each one also has its own settings, such as `spread` or `rays`, listed on its page.

| Setting | Default | What it does |
| --- | --- | --- |
| `colors` | Set by the shader | Hex colors, in the order the shader lists them. Transparency is ignored |
| `speed` | `1` | Time multiplier. `0` holds a still frame |
| `grain` | About `0.35` | Film grain, from `0` to `1` |
| `interactive` | `true` | Whether the shader follows the pointer |
| `paused` | `false` | Stops the animation where it is |
| `renderer` | `auto` | `auto` uses the GPU when there is one. `cpu` always uses JavaScript. `webgl` also accepts software drivers |
| `onStats` | None | React only. Called twice a second with the renderer, resolution and frame time |

## Layout

To center or arrange your content, put the flexbox or grid on an element inside the shader, not on the shader itself. In Safari, a headline laid out by `<undimmed-hero>` itself can jump to the top when a framework creates the tag.

```html
<undimmed-hero shader="haze" style="display: block; background: #070d12">
  <div style="display: grid; place-items: center; min-height: 100svh">
    <h1>Your headline</h1>
  </div>
</undimmed-hero>
```

## Text on top

Keep the text you place over a shader readable. Use near-white text on shaders marked dark, and near-black text on those marked light. If you change the background color, choose the text color to suit the new one. If your text is small, add a gradient from the background color behind it.

## Machines without a GPU

Each shader is written once and compiled twice, to WebGL and to a JavaScript loop. When a browser has no hardware graphics, the JavaScript version draws the same picture at a lower resolution, up to 30 times a second. It works in background threads, on half of the processor's cores and four at most, so your page stays responsive. It lowers the resolution, then the frame rate, on slower machines. An old graphics card can be slower than that. When one can't keep up and JavaScript draws a bigger picture, the shader moves to JavaScript by itself. You don't need to detect anything.

## Performance

- All shaders on a page share one WebGL context, so you can't run into the browser's limit.
- A shader that scrolls out of view stops drawing and frees its pixel memory.
- Animation stops in background tabs.
- Soft shaders draw at half resolution or less, because the result looks the same.

## Reduced motion

Visitors who ask their system for less motion get one still frame. If your page needs its own pause button, pass `paused`.

## Content Security Policy

A strict policy works. Without a GPU, shaders look sharper if you allow `blob:` in both `worker-src` and `script-src`, because the background threads start from a blob and load each shader from another. If either is missing, they draw on the page's own thread at a lower resolution, and the browser logs what it blocked. The film grain needs `img-src data:`. If your server renders the React components, their `style` attributes need `style-src 'unsafe-inline'`, as with any React inline style.

## Browser support

Current Chrome, Edge, Firefox and Safari, on desktop and mobile. If JavaScript is off, visitors see a plain background. The React components set it when they render on the server. With the HTML tag it comes from the `background` in your `style`, so keep that when you copy the examples.

## Versions

Undimmed follows semantic versioning. Setting names, color order and the HTML attributes only change in a major version. How a shader looks may be refined in a minor version, so pin an exact version if you need every pixel to stay the same.

## Use it with an AI agent

Every component page has a **Copy prompt** button. It copies complete instructions, including the settings you chose, to paste into Claude Code, Cursor, Codex or any other coding agent. Agents can also read [llms.txt](/llms.txt), or add `.md` to the address of any page here.
