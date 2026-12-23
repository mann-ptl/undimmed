import type { Range } from 'undimmed'
import type { Entry } from './catalog'

// Everything the site knows about a shader's settings: names, limits, defaults, which ones
// were changed, and how they look in an address. No React and no browser, so it can be tested in Node.

export interface Tuning {
  colors: readonly string[]
  /** Every numeric setting by name, speed and grain included. */
  values: Record<string, number>
  renderer: 'auto' | 'cpu'
}

/** Every numeric setting as `[default, min, max]`. */
export const ranges = (entry: Entry): Record<string, Range> => ({ ...entry.params, speed: [1, 0, 3], grain: [entry.grain, 0, 1] })

export const defaults = (entry: Entry): Tuning => ({
  colors: entry.colors,
  values: Object.fromEntries(Object.entries(ranges(entry)).map(([key, [value]]) => [key, value])),
  renderer: 'auto',
})

/** Only the settings that differ from the shader's defaults, as component props. */
export function changed(entry: Entry, { colors, values, renderer }: Tuning) {
  const props: [name: string, value: string | number | readonly string[]][] = []
  if (colors.some((color, i) => color !== entry.colors[i])) props.push(['colors', colors])
  for (const [key, [value]] of Object.entries(ranges(entry))) if (values[key] !== value) props.push([key, values[key]])
  if (renderer !== 'auto') props.push(['renderer', renderer])
  return props
}

export const toAddress = (entry: Entry, tuning: Tuning): Record<string, string> =>
  Object.fromEntries(changed(entry, tuning).map(([key, value]) => [key, typeof value === 'object' ? value.join('-').replaceAll('#', '') : String(value)]))

/**
 * The settings in an address, with defaults for the rest. Anyone can write an address, and these
 * end up in code people copy, so only real colors and in-range numbers get in.
 */
export function fromAddress(entry: Entry, saved: URLSearchParams): Tuning {
  const tuning = defaults(entry)
  const colors = saved.get('colors')?.toLowerCase().split('-') ?? []
  if (colors.length === entry.colors.length && colors.every((color) => /^[\da-f]{6}$/.test(color))) tuning.colors = colors.map((color) => `#${color}`)
  for (const [key, [, min, max]] of Object.entries(ranges(entry))) {
    const value = Number(saved.get(key) || NaN)
    if (value >= min && value <= max) tuning.values[key] = value
  }
  if (saved.get('renderer') === 'cpu') tuning.renderer = 'cpu'
  return tuning
}

/** The reference table, for the page and for its markdown twin. */
export const table = (entry: Entry): { name: string; value: string; accepts: string }[] => [
  { name: 'colors', value: entry.colors.join(' '), accepts: `${entry.colors.length} hex colors: ${entry.colorNames.join(', ')}` },
  ...Object.entries(entry.params).map(([name, [value, min, max]]) => ({ name, value: String(value), accepts: `${min} to ${max}` })),
  { name: 'speed', value: '1', accepts: 'Any number. 0 holds still' },
  { name: 'grain', value: String(entry.grain), accepts: '0 to 1' },
  { name: 'interactive', value: 'true', accepts: 'Whether it follows the pointer' },
  { name: 'paused', value: 'false', accepts: 'true or false' },
  { name: 'renderer', value: 'auto', accepts: 'auto, webgl or cpu' },
  { name: 'onStats', value: 'none', accepts: 'React only. Function called twice a second' },
]
