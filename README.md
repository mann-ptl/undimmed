# Undimmed

24 animated shader backgrounds for React and any web app. Each one runs on WebGL or in plain JavaScript and draws the same picture, so visitors without a GPU see the same hero as everyone else.

![UNDIMMED, above a grid of all its shaders, each labeled with its name](https://raw.githubusercontent.com/mann-ptl/undimmed/main/public/preview.jpg)

```sh
npm install undimmed
```

```tsx
import { Haze } from 'undimmed'

<Haze style={{ minHeight: '100svh' }}>
  <h1>Your headline</h1>
</Haze>
```

Without React:

```html
<script
  type="module"
  src="https://cdn.jsdelivr.net/npm/undimmed@1.0.0/dist-lib/element.js"
></script>

<undimmed-hero
  shader="haze"
  style="display: block; min-height: 100svh; background: #070d12"
>
  <h1>Your headline</h1>
</undimmed-hero>
```

| Import | Use it for |
| --- | --- |
| `undimmed` | React and Next.js components |
| `undimmed/element` | The `<undimmed-hero>` tag, for Vue, Svelte, Angular, Astro and plain HTML |
| `undimmed/dom` and `undimmed/shaders/<name>` | `attach(element, shader, settings)`, for anything else |

The full guide is at [undimmed.dev/docs](https://undimmed.dev/docs).

## Work on this repository

```sh
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run build` | Builds the site into `dist/`: every page as HTML and markdown, the sitemap, `llms.txt` and the shadcn registry |
| `npm start` | Serves `dist/` on port 3000, or `PORT`. It loads the site once, so restart it after a build |
| `npm run build:lib` | Builds the npm package into `dist-lib/` |
| `npm test` | Tests the shader compiler, the settings in shared addresses and the contrast of the page's colors |
| `npm run test:browser` | Tests starting, updating, removing, slow machines and losing the graphics card in a real page, and choosing a shader on the home page. Needs Chrome |
| `npm run test:parity` | Draws every shader on WebGL and in JavaScript and compares the pixels. Needs Chrome |
| `npm run test:site` | Builds the site and repeats the checks that search engines and is-agentic.com make |
| `npm run images` | Redraws the social images, the preview above and the icons. Needs Chrome. Run it after changing a shader |

| Folder | What is in it |
| --- | --- |
| `src/undimmed/` | The library: the only part that goes to npm |
| `src/site/pages/` | One file for each kind of page |
| `src/site/components/` | Pieces that pages share |
| `src/site/lib/` | What the site knows, without markup: the shader catalogue, settings, page list, code snippets and colors |
| `content/` | The text pages, in markdown |

To add a text page, put its markdown in `content/` and add it to `src/site/lib/sitemap.ts`. Its route, sitemap entry and markdown version follow from that. Link to it from the footer in `src/site/components/Layout.tsx`.

To add a shader, put `name.glsl` and `name.ts` in `src/undimmed/shaders/`, export it from `src/undimmed/index.ts`, describe it in `src/site/lib/catalog.ts`, and run `npm run images`.

## Launch

1. Fill in `site.config.js`: the public address, the repository and a contact email. Put the same address in the docs link above. The contact page appears once there is a repository or an email.
2. Run `npm publish`. The install commands and the script tag on the site only work after this.
3. Run `npm run build` and `npm start` on any Node host. A static host also works, but then agents get markdown only at the `.md` addresses and not from an `Accept: text/markdown` header.
4. Run `npx is-agentic <your domain>`, and submit `/sitemap.xml` in Google Search Console.

## License

MIT
