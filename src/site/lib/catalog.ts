import type { ComponentType } from 'react'
import * as undimmed from 'undimmed'
import { DEFAULT_GRAIN } from '../../undimmed/define'
import type { Range, Shader } from 'undimmed'
import { format } from './format'
import { toneOf } from './theme'

export interface Entry extends Omit<Shader, 'program'> {
  slug: string
  // Each component has its own parameter props; the site drives them all generically.
  Component: ComponentType<any>
  params: Record<string, Range>
  tone: 'dark' | 'light'
  /** Which of its colors the page takes as background, and which as text tint. */
  dye: readonly [ground: number, ink: number]
  /** What people would search for. */
  kind: string
  about: string
  detail: string
  colorNames: string[]
  grain: number
  source: string
}

const sources = import.meta.glob<string>('../../undimmed/shaders/*.glsl', { eager: true, query: '?raw', import: 'default' })

type Name = { [K in keyof typeof undimmed]: K }[keyof typeof undimmed]

const entry = (name: Name, dye: Entry['dye'], kind: string, about: string, detail: string): Entry => {
  const slug = name.toLowerCase()
  const { shader }: { shader: Shader } = undimmed[name]
  const source = sources[`../../undimmed/shaders/${slug}.glsl`]
  return {
    ...shader,
    grain: shader.grain ?? DEFAULT_GRAIN,
    tone: toneOf({ dye }, shader.colors),
    slug, dye, kind, about, detail,
    source: format(source),
    Component: undimmed[name],
    colorNames: [...source.matchAll(/^uniform vec3 c\d; \/\/ (.*)$/gm)].map((m) => m[1]),
  }
}

export const catalog: Entry[] = [
  entry('Fluted', [0, 3], 'Fluted glass gradient background', 'A band of light broken up by ribbed glass.',
    'A slow glow drifts behind vertical ribs, and each rib bends it a little differently. It suits product launches, music and nightlife. Fewer flutes look architectural; more look like fabric.'),
  entry('Eclipse', [0, 2], 'Solar eclipse background', 'A dark disc with streaming light behind it.',
    'The corona shifts around a disc that stays dark, which leaves a calm place in the middle for a short headline. Move the pointer and the bright spot on the rim leans towards it.'),
  entry('Smoke', [0, 1], 'Ink smoke background', 'Ink curling through water, stained at the edges.',
    'Dark ink folds through a pale ground with a second color bleeding at its edges. It works for editorial, fashion and studio sites that want movement on a light page.'),
  entry('Sail', [0, 3], 'Flowing ribbon background', 'A sheet of color curling down one side of the page.',
    'One long sheet turns slowly and shows its other face, with fine streaks running along it. It keeps mostly to the right of a wide screen, so the left has room for a headline and a button. Set the first color to your page and the sheet has no visible frame.'),
  entry('Chrome', [0, 2], 'Liquid metal background', 'Liquid metal under a studio softbox.',
    'Hard white reflections slide over dark steel, with a thin tint where they meet. Set the edge tint to your brand color and leave the rest alone.'),
  entry('Lava', [0, 3], 'Lava lamp background', 'Molten blobs that merge, split and rise.',
    'Hot shapes join and part as they climb, and the pointer adds one of its own. Swap the reds for blues or greens and it stops looking like heat.'),
  entry('Contour', [0, 2], 'Topographic map background', 'A map of hills that are slowly on the move.',
    'Contour lines spread and gather as the land under them changes, with every fifth line heavier and the summit ringed in red. The pointer raises a hill of its own. It suits outdoor brands, maps and data products.'),
  entry('Hoop', [0, 3], 'Colored shadow background', 'One hoop, three lamps, three colored shadows.',
    'Each lamp throws its own shadow of the same slowly tilting hoop, and the colors mix where they cross. Edges are sharp near the wall and soft away from it. Your pointer moves the lamps. It is one calm shape on a plain page, so it suits almost any brand: change the four colors and it can be loud, pastel, dark or black and white.'),
  entry('Twist', [0, 1], 'Line wave background', 'A band of fine threads, turning over on itself.',
    'The threads gather into a bright edge where the band curls, and the ones further away go dim. The space around the band stays dark, so text has room above or below it. Fewer threads make it bolder.'),
  entry('Meander', [0, 4], 'River map background', 'A river that keeps moving, and the beds it leaves behind.',
    'Seen from the air, each bend grows and shifts at its own pace, and every few seconds the river leaves another colored bed behind. Point near it and it bends towards you, off its old course. It keeps to the right on wide screens, so a left-aligned headline has room.'),
  entry('Bloom', [0, 2], 'Glowing flower background', 'A slow flower, lit from the heart.',
    'Nine overlapping petals turn around a bright center. The flower sits right of center on wide screens, so a left-aligned headline has room.'),
  entry('Dither', [0, 1], 'Dithered pixel background', 'A planet over a tide, in hard square pixels.',
    'Ordered dithering in a handful of flat colors. Every dot is one drawn pixel, so it is among the lightest shaders here. The light on the planet follows the pointer.'),
  entry('Wash', [3, 2], 'Grainy gradient background', 'Flat color bending into flat color.',
    'Four colors fold into each other with visible film grain. It takes a brand palette well, because no color is mixed with black or white.'),
  entry('Haze', [0, 1], 'Stage spotlight background', 'Five stage lamps sweeping through smoke.',
    'Two colors of beam cross in drifting haze and pool on the floor. Point anywhere and the lamps turn to follow. It suits events, venues and launches.'),
  entry('Wake', [0, 2], 'Boat wake background', 'Small boats crossing calm water, seen from high above.',
    'Behind each boat are the two sets of waves that every ship leaves, meeting along the edge of a V. The boats change course to pass your pointer, and their wakes bend with them. Most of the water stays calm, which leaves room for text.'),
  entry('Crescent', [0, 0], 'Eclipse shadow background', 'Hundreds of crescent suns under a tree.',
    'During a partial eclipse, every gap between leaves projects its own picture of the bitten sun. Your pointer is the moon: move it and all the crescents turn together, or hold it in the middle and they close into rings.'),
  entry('Strata', [1, 0], 'Layered paper background', 'Soft layers, each casting a shadow on the next.',
    'A single smooth slope is cut into steps, and every step fades from a lit edge into shade. In its own pale colors it is quiet enough to sit behind a whole page. Two darker colors turn it into something heavier.'),
  entry('Prism', [0, 3], 'Light refraction background', 'One line of light split into three.',
    'Three thin waves run together, turn white where they overlap, then fan apart. Most of the picture stays black, so text can go almost anywhere.'),
  entry('Dunes', [0, 2], 'Layered landscape background', 'Layered ridges fading into warm mist.',
    'Up to six ridges slide past at different speeds, with mist pooling between them. The sky stays flat, which leaves the top half free for a headline.'),
  entry('Horizon', [0, 2], 'Planet horizon background', 'First light over the edge of a planet.',
    'A thin bright arc with atmosphere above it and night below. The sun drifts slowly along the edge, and follows the pointer.'),
  entry('Foliage', [0, 1], 'Leaf shadow background', 'Leaf shadows moving on a sunlit wall.',
    'Soft and sharp leaves overlap the way real shadows do, and sway in a light breeze. It suits food, travel, wellness and interiors.'),
  entry('Silk', [0, 2], 'Silk fabric background', 'Heavy cloth folding over itself.',
    'Broad folds with finer creases inside them, lit from one side. Turn the sheen down for velvet, or up for satin.'),
  entry('Aurora', [0, 1], 'Northern lights background', 'Tall curtains of light over a dark horizon.',
    'Three curtains with a sharp lower edge and fine vertical rays that fade upwards. The bottom of the picture stays dark.'),
  entry('Blinds', [1, 0], 'Window light background', 'Afternoon sun through a slatted window.',
    'Two panes of slatted light lie across a plain wall and drift with the hour. It is one of the cheapest shaders to draw.'),
  entry('Engrave', [0, 1], 'Engraved lines background', 'A draped sheet, drawn only in lines of ink.',
    'The lines swell in the shade and thin out in the light, as on a banknote. There are just two colors, paper and ink, so it takes on any brand at once. The pointer presses a dent into the sheet.'),
  entry('Bokeh', [0, 1], 'Bokeh lights background', 'Out-of-focus city lights.',
    'Five depths of soft discs drift at their own speeds and gather along a street line. Moving the pointer shifts the near ones more than the far ones.'),
  entry('Ripple', [1, 0], 'Water ripple background', 'Rings crossing on still water.',
    'Two sets of rings meet and pass through each other, with light catching one side. The second set follows the pointer.'),
  entry('Caustics', [0, 2], 'Underwater light background', 'Sunlight on the floor of a pool.',
    'Bright lines gather and slip apart over deep water. Lower the brightness if your text sits near the top, where the light is strongest.'),
  entry('Halftone', [0, 1], 'Animated dot grid background', 'A grid of dots that swell as a wave passes.',
    'Every dot keeps its place and only changes size, so the page stays orderly while it moves. The dots are smallest near the top. It suits software, docs and product pages, and the pointer raises a swell of its own.'),
]

/** By name, because the order above is only the order they are shown in. */
export const named = (name: Name) => catalog.find((entry) => entry.name === name)!

/**
 * The shader someone last opened or picked, so the home page can greet them with it.
 * Only in memory: nothing about what people look at is saved in the browser.
 */
export const chosen: { entry?: Entry } = {}
