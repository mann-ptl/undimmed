# Contributing to Undimmed

Bug reports, fixes and new shaders are all welcome. For anything larger, open an issue first so we can agree on it before you spend time.

By taking part you agree to the [code of conduct](CODE_OF_CONDUCT.md), and that your contribution is released under the [MIT license](LICENSE). Report security problems privately, as [SECURITY.md](SECURITY.md) describes.

## Set up

You need Node 24 and, for some commands, Google Chrome.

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
| `npm run images -- <shader>` | Draws one shader's social image and measures its name. Needs Chrome |
| `npm run images` | Redraws every social image, the README's preview and the icons. Only for releases |

If Chrome isn't on your `PATH` as `google-chrome`, set `CHROME` to its full path.

| Folder | What is in it |
| --- | --- |
| `src/undimmed/` | The library: the only part that goes to npm |
| `src/site/pages/` | One file for each kind of page |
| `src/site/components/` | Pieces that pages share |
| `src/site/lib/` | What the site knows, without markup: the shader catalogue, settings, page list, code snippets and colors |
| `content/` | The text pages, in markdown |

## Add a shader

Read the comment at the top of `src/undimmed/compile.js` first. It defines the small language shaders are written in.

1. Put `name.glsl` and `name.ts` in `src/undimmed/shaders/`. An existing pair, such as `haze`, shows the shape.
2. Import and export it in `src/undimmed/index.ts`. Both lists are alphabetical.
3. Describe it in `src/site/lib/catalog.ts`. The site shows shaders in this order. Pick a place between two that look different from yours, not the first or last.
4. Run `npm run images -- name` and look at `public/og/name.jpg`. Would a headline be readable on it?
5. Run `npm test` and `npm run test:parity`.

Several shaders can be in review at once, so keep to the files above. Don't write the number of shaders anywhere, and don't commit `public/preview.jpg`, which is redrawn for each release.

## Add a text page

Put its markdown in `content/` and add it to `src/site/lib/sitemap.ts`. Its route, sitemap entry and markdown version follow from that. Link to it from the footer in `src/site/components/Layout.tsx`.

## Branches

`main` is always ready to release. Nobody pushes to it directly. Branch from it, open a pull request, and delete the branch once it is merged.

Name branches `<type>/<short-description>`, in lowercase with hyphens, using a type from the table below:

```text
feat/ember-shader
fix/safari-resize
docs/vue-example
```

## Commits

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/):

```text
<type>(<optional scope>): <description>

<optional body: why, not what>

<optional footers, such as Closes #12>
```

| Type | Use it for |
| --- | --- |
| `feat` | Something new for users, including a shader |
| `fix` | A bug fix |
| `perf` | The same result, faster or smaller |
| `refactor` | A code change that users can't notice |
| `docs` | The README, this guide or the text pages |
| `test` | Tests only |
| `build` | The build or dependencies |
| `ci` | GitHub Actions |
| `chore` | Anything else, including releases |

- Scopes are `shaders`, `lib` and `site`. Leave the scope out when none fits.
- Write the description as an instruction, starting in lowercase, with no full stop. Keep the whole first line within 72 characters.
- Mark a breaking change with `!` before the colon, and explain it in a `BREAKING CHANGE:` footer. What counts as breaking is under "Versions" in [the docs](content/docs.md).

```text
feat(shaders): add Ember
fix(lib): keep the last frame when the context is lost
feat(lib)!: rename the haze setting to density
```

## Pull requests

- One change per pull request. A shader is one change.
- The title follows the commit format, because pull requests are squashed and the title becomes the commit on `main`.
- Fill in the template. Anything people can see needs a picture.
- Every check has to pass before a merge.

## Release

For maintainers. Versions follow [Semantic Versioning](https://semver.org): `fix` and `perf` raise the last number, `feat` the middle one and a breaking change the first.

1. On a `chore/release-1.2.3` branch, run `npm version 1.2.3 --no-git-tag-version`, put the same version in the script tags in `README.md` and `content/docs.md`, and run `npm run images`.
2. Open a pull request called `chore: release 1.2.3` and merge it.
3. On the updated `main`, run `npm publish`, then `git tag v1.2.3` and `git push origin v1.2.3`.
4. Run `gh release create v1.2.3 --generate-notes`.
5. Open the CI run for the merge on `main` and choose **Re-run failed jobs** to deploy the site. Its deploy job fails until the new version is on npm, because the site's script tags name that version.

Every other merge to `main` deploys the site by itself once the checks pass.

A static host also works for the site, but then agents get markdown only at the `.md` addresses and not from an `Accept: text/markdown` header.
