# Undimmed

Animated shader backgrounds for React and any web app. Each one runs on WebGL or in plain JavaScript and draws the same picture, so visitors without a GPU see the same hero as everyone else.

![UNDIMMED, above a grid of its shaders, each labeled with its name](https://raw.githubusercontent.com/mann-ptl/undimmed/main/public/preview.jpg)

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
  src="https://cdn.jsdelivr.net/npm/undimmed@1.1.0/dist-lib/element.js"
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

## Contributing

New shaders, fixes and bug reports are welcome. [CONTRIBUTING.md](https://github.com/mann-ptl/undimmed/blob/main/CONTRIBUTING.md) explains how to run the project, add a shader and open a pull request.

## License

[MIT](https://github.com/mann-ptl/undimmed/blob/main/LICENSE)
