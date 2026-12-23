# Working on Undimmed

Commands, folders, the steps for adding a shader or a page, and the rules for branches, commits and pull requests are in [CONTRIBUTING.md](CONTRIBUTING.md). Follow them. This file holds what the code and tests won't tell you.

## Shaders

- Read the comment at the top of `src/undimmed/compile.js` before writing or editing a `.glsl` file. It defines the small language shaders are written in and every name they can read. The shared functions are in `src/undimmed/shaders/lib.glsl`.
- Make each hard edge at least `px` wide, as in `smoothstep(.42, .46 + px * 2., r)`. A narrower one passes every test and still turns to stairs for visitors without a GPU, who see the picture at low resolution.
- After changing a shader, run `npm run test:parity` and `npm run images -- <name>` as well as `npm test`. The social images are committed, and nothing checks that they are current.

## Library (`src/undimmed/`)

- It has zero dependencies, and the prompt people copy from the site says so. Use the platform instead.

## Site (`src/site/`)

- Colors come from the shader on the page, through `--ground` and `--ink` (`lib/theme.ts`). Build any new color by mixing those two.
- Links to a section of the same page use the router's `Link`. With a plain `<a href="#…">`, Firefox and Safari jump back to the top.
- `content/privacy.md` promises no cookies, no analytics and no requests to other companies, and says exactly what the browser remembers. Keep visitor state in memory or in the address. If a change has to store or send anything, update that page in the same commit.
