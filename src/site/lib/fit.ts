import known from './fits.json'

export interface Fit {
  /** Font width, in percent. */
  stretch: number
  /** Length of the word at that width, in ems. */
  em: number
}

/** Measured once by `npm run images`, so titles are right in the HTML before any script runs. */
export const fits: Record<string, Fit | undefined> = known

/** Finds the font width that makes a word fill the line at a constant letter height. */
export function fit(probe: HTMLElement): Fit {
  const measure = (stretch: number) => {
    probe.style.fontStretch = `${stretch}%`
    return probe.offsetWidth / 200
  }
  const goal = 3.35 // line length in ems; what most four to eight letter words can reach
  const stops = [62, 100, 125].map((stretch) => [stretch, measure(stretch)])
  let stretch = goal <= stops[0][1] ? 62 : 125
  for (let i = 0; i < 2; i++) {
    const [[s0, w0], [s1, w1]] = [stops[i], stops[i + 1]]
    if (goal > w0 && goal <= w1) stretch = s0 + ((s1 - s0) * (goal - w0)) / (w1 - w0)
  }
  stretch = Math.round(stretch * 10) / 10
  return { stretch, em: Math.round(measure(stretch) * 1000) / 1000 }
}
