/**
 * Lays out GLSL, and the JS made from it, for reading: one statement to a line, indented, and
 * broken at `width`. It only ever changes whitespace, so what people copy still compiles.
 */
export function format(code: string, width = 72) {
  const out: string[] = []
  let depth = 0
  for (const line of code.split('\n')) {
    const [, body, comment] = line.trim().match(/^(.*?)\s*(\/\/.*)?$/)!
    const parts = statements(body)
    if (!parts.length) {
      out.push(...(comment ? words(comment.slice(3), '  '.repeat(depth) + '// ', width) : ['']))
      continue
    }
    if (out.at(-1)?.startsWith('uniform') && !body.startsWith('uniform')) out.push('')
    for (const part of parts) {
      if (part.startsWith('}')) depth--
      out.push(...wrap(part, '  '.repeat(depth), width))
      if (part.endsWith('{')) depth++
    }
    if (comment) out[out.length - 1] += ` ${comment}`
  }
  return out.join('\n').trim()
}

/** Splits after `;` and `{`, and around `}`, but not inside the brackets of a `for`. */
function statements(line: string) {
  const parts: string[] = []
  let from = 0
  let nested = 0
  const cut = (to: number) => {
    const part = line.slice(from, to).trim()
    if (part) parts.push(part)
    from = to
  }
  for (let i = 0; i < line.length; i++) {
    if (line[i] === '(') nested++
    else if (line[i] === ')') nested--
    else if (nested === 0 && line[i] === '}') cut(i)
    if (nested === 0 && /[;{}]/.test(line[i])) cut(i + 1)
  }
  cut(line.length)
  return parts
}

/** Breaks a long statement at its outermost comma that still fits, or failing that the outermost operator. */
function wrap(text: string, indent: string, width: number, rest = `${indent}  `): string[] {
  const room = width - indent.length
  if (text.length <= room) return [indent + text]
  let nested = 0
  let best = { at: 0, rank: Infinity }
  for (let i = 0; i < room; i++) {
    if (text[i] === '(') nested++
    else if (text[i] === ')') nested--
    else if (text[i] === ' ' && i > room * 0.15) {
      const [, sign] = text.slice(i).match(/^ ([-+*/]) /) ?? []
      if (text[i - 1] !== ',' && !sign) continue
      const rank = nested * 3 + (!sign ? 0 : /[-+]/.test(sign) ? 1 : 2)
      if (rank <= best.rank) best = { at: i, rank }
    }
  }
  if (!best.at) return [indent + text]
  return [indent + text.slice(0, best.at), ...wrap(text.slice(best.at + 1), rest, width, rest)]
}

function words(text: string, prefix: string, width: number) {
  const lines = [prefix]
  for (const word of text.split(' ')) {
    if (lines.at(-1)!.length + word.length > width) lines.push(prefix)
    lines[lines.length - 1] += `${word} `
  }
  return lines.map((line) => line.trimEnd())
}
