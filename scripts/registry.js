// A shadcn-compatible registry: each component as plain source files, with the shader compiled.
import { readFileSync } from 'node:fs'
import site from '../site.config.js'
import { compileLib, compileModule } from '../src/undimmed/compile.js'

const read = (file) => readFileSync(`src/undimmed/${file}`, 'utf8')
const local = (source) => source.replace(/(from '|import\(')(\.[^']+)\.js'/g, "$1$2'")

export function registry(catalog) {
  const file = (name, content) => ({ path: `undimmed/${name}`, content, type: 'registry:component', target: `components/undimmed/${name}` })
  const shared = ['engine.ts', 'pool.ts', 'define.ts', 'attach.ts', 'react.tsx'].map((name) => file(name, local(read(name))))
  // Generated code is untyped, so it ships as JavaScript with a declaration: shadcn strips a leading @ts-nocheck.
  shared.push(file('lib.js', compileLib(read('shaders/lib.glsl'))))
  const items = catalog.map((entry) => {
    const definition = local(read(`shaders/${entry.slug}.ts`)).replace("'../define'", "'./define'").replace("'./" + entry.slug + ".glsl'", `'./${entry.slug}.program'`)
    return {
      $schema: 'https://ui.shadcn.com/schema/registry-item.json',
      name: entry.slug,
      type: 'registry:component',
      title: entry.name,
      description: `${entry.kind}. ${entry.about}`,
      files: [
        ...shared,
        file(`${entry.slug}.program.js`, compileModule(read(`shaders/${entry.slug}.glsl`), './lib')),
        file(`${entry.slug}.program.d.ts`, "import type { Program } from './engine'\n\ndeclare const program: Program\nexport default program\n"),
        file(`${entry.slug}.tsx`, `'use client'\n${definition.replace('export default /* @__PURE__ */ define(', "import { hero } from './react'\n\nexport const " + entry.name + ' = hero(define(').trimEnd()})\n`),
      ],
    }
  })
  return {
    registry: {
      $schema: 'https://ui.shadcn.com/schema/registry.json',
      name: 'undimmed',
      homepage: site.url,
      items: items.map(({ $schema, files, ...item }) => ({ ...item, files: files.map(({ content, ...rest }) => rest) })),
    },
    ...Object.fromEntries(items.map((item) => [item.name, item])),
  }
}
