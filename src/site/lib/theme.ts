import { useLayoutEffect } from 'react'
import type { Entry } from './catalog'

/** Relative luminance of a hex color, as in WCAG. */
const luminance = (hex: string) =>
  [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => {
    const c = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255
    return sum + weight * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  }, 0)

/** People can recolor a shader, so its tone follows its ground. White and black text are equally readable at 0.179. */
export const toneOf = ({ dye }: Pick<Entry, 'dye'>, colors: readonly string[]) => (luminance(colors[dye[0]]) < 0.179 ? 'dark' : 'light')

// Mix in black or white: the usual share of the color, or less if the result would pass the luminance limit.
// Lightness in oklab is the cube root of luminance, so the share can be worked out directly.
const mix = (color: string, share: number, most: number, pole: string) => `color-mix(in oklab, ${color} ${Math.min(share, Math.floor(most * 100))}%, ${pole})`
const darken = (color: string, share: number, limit: number) => mix(color, share, Math.cbrt(limit / luminance(color)), '#000')
const lighten = (color: string, share: number, limit: number) => mix(color, share, (1 - Math.cbrt(limit)) / (1 - Math.cbrt(luminance(color))), '#fff')

/**
 * The site has no colors of its own: it takes them from a shader's palette.
 * The limits keep text readable for any palette, and leave every shader's own colors as they are.
 */
export function dye(entry: Pick<Entry, 'dye'>, colors: readonly string[]) {
  const [ground, ink] = entry.dye.map((i) => colors[i])
  return toneOf(entry, colors) === 'dark'
    ? { '--ground': darken(ground, 82, 0.047), '--ink': lighten(ink, 28, 0.65) }
    : { '--ground': lighten(ground, 82, 0.44), '--ink': darken(ink, 32, 0.013) }
}

/** Dyes the whole document. */
export function useDye(entry: Entry, colors = entry.colors) {
  useLayoutEffect(() => {
    const root = document.documentElement
    for (const [key, value] of Object.entries(dye(entry, colors))) root.style.setProperty(key, value)
    root.style.colorScheme = toneOf(entry, colors)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colors[entry.dye[0]])
  }, [entry, colors.join()])
}
