import { use, useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import type { Stats } from 'undimmed'
import { compile } from '../../undimmed/compile.js'
import { Billboard } from '../components/Billboard'
import { Code, CopyButton } from '../components/Code'
import { Install } from '../components/Install'
import { Motion, Shader } from '../components/Shader'
import { catalog, chosen, type Entry } from '../lib/catalog'
import { fits } from '../lib/fit'
import { format } from '../lib/format'
import { openPrompt } from '../lib/snippets'
import { useDye } from '../lib/theme'

const example = `uniform vec3 c1;
uniform vec3 c2;
uniform float slats;
float s = abs(fract(y * slats + x) - .5);
tint(c1, 1.);
tint(c2, 1. - smoothstep(.2, .3, s));`
const compiled = compile(example + '\n')

export function Landing() {
  const [entry, setEntry] = useState(chosen.entry ?? catalog[0])
  useDye(entry)
  return (
    <>
      <Stage entry={entry} onPick={setEntry} />
      <Compare entry={entry} />

      <section className="sheet">
        <h2>Written once, compiled twice</h2>
        <p className="lead">
          Every shader is a short file of scalar GLSL. The build turns it into a fragment shader and into a
          JavaScript loop, so a machine without a GPU gets the same math and not a stand-in gradient. A test
          draws all {catalog.length} both ways and compares every pixel.
        </p>
        <div className="outputs">
          <Code label="You write" copy={false}>{format(example, 44)}</Code>
          <Code label="WebGL gets" copy={false}>{format(compiled.glsl, 58)}</Code>
          <Code label="Everything else gets" copy={false}>{format(compiled.js, 58)}</Code>
        </div>
      </section>

      <section className="sheet">
        <h2 className="hidden">How it behaves</h2>
        <ul className="claims">
          <li>One WebGL context, <span>however many shaders are on the page.</span></li>
          <li>Scroll past one <span>and it stops drawing and gives its memory back.</span></li>
          <li>Slow machine? <span>The picture gets smaller, then the frame rate drops. The page stays usable.</span></li>
          <li>First frame at once. <span>JavaScript draws while the GPU is still compiling.</span></li>
          <li>Reduced motion <span>gets one still frame, and the loop ends.</span></li>
        </ul>
      </section>

      <section className="sheet">
        <h2>Let your agent add it</h2>
        <p className="lead">
          Copy the prompt, paste it into your coding agent, and it will pick a shader that fits your page, install
          it and check the result. Or add {entry.name} yourself.
        </p>
        <CopyButton className="solid" text={openPrompt()}>Copy agent prompt</CopyButton>
        <Install entry={entry} first="react" />
        <p className="after"><Link to="/docs" viewTransition>Read the docs</Link></p>
      </section>

      <Link className="exit" to="/components" viewTransition>
        <Shader of={entry} className="fill" />
        <svg aria-hidden="true" viewBox="0 0 1000 290">
          <mask id="cut">
            <rect x="-3000" y="-3000" width="7000" height="7000" fill="#fff" />
            <text x="500" y="250" textAnchor="middle" textLength="960" lengthAdjust="spacingAndGlyphs" fill="#000"
              style={{ fontStretch: `${fits.Undimmed?.stretch}%`, fontSize: 960 / (fits.Undimmed?.em ?? 3.35) }}>UNDIMMED</text>
          </mask>
          <rect x="-3000" y="-3000" width="7000" height="7000" mask="url(#cut)" />
        </svg>
        <span>See all {catalog.length} components</span>
      </Link>
    </>
  )
}

/** Full-screen shader. The list of names changes it; the big name opens its page. */
function Stage({ entry, onPick }: { entry: Entry; onPick: (entry: Entry) => void }) {
  const { paused } = use(Motion)
  // Bottom to top. A new pick opens over whatever is showing, half-open reveals included.
  const [layers, setLayers] = useState([{ id: 0, entry, origin: '' }])
  const [touched, setTouched] = useState(!!chosen.entry)
  const list = useRef<HTMLUListElement>(null)
  const origin = useRef('50% 60%')
  const aim = useRef({ x: 0, y: 0, frame: 0 })

  const pick = (next: Entry, reveal = true) => {
    if (next === entry) return
    onPick(next)
    setLayers((all) => {
      const layer = { id: all.at(-1)!.id + 1, entry: next, origin: origin.current }
      // The bottom one covers the page and the next ones are the furthest open, so when names fly past it's the newest that goes.
      return reveal ? [...all.slice(0, 3), layer] : [layer]
    })
  }

  // On a phone the names are one long row, and the current one can start out of sight.
  useEffect(() => {
    const current = list.current?.querySelector<HTMLElement>('[aria-pressed=true]')
    if (current) list.current!.scrollLeft = current.offsetLeft - innerWidth / 2
  }, [])

  // Plays through the set until someone takes over.
  useEffect(() => {
    if (touched || paused || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setTimeout(() => {
      if (scrollY < innerHeight / 2 && !document.hidden) pick(catalog[(catalog.indexOf(entry) + 1) % catalog.length])
    }, 5500)
    return () => clearTimeout(timer)
  })

  const pass = () => cancelAnimationFrame(aim.current.frame)

  const take = (next: Entry, reveal?: boolean) => {
    pass()
    setTouched(true)
    chosen.entry = next
    pick(next, reveal)
  }

  // Names on the way to somewhere else don't count: the mouse has to slow to under 12 pixels in 100 ms on one.
  // It counts frames too, because on a page that froze for 100 ms the mouse only looks still.
  const settle = (event: React.PointerEvent, next: Entry) => {
    const { clientX: x, clientY: y } = event
    if (event.pointerType !== 'mouse') return
    if (event.type === 'pointermove' && Math.hypot(x - aim.current.x, y - aim.current.y) < 12) return
    pass()
    const start = performance.now()
    const wait = (frames: number) => {
      aim.current.frame = requestAnimationFrame(() => (frames >= 2 && performance.now() - start >= 100 ? take(next) : wait(frames + 1)))
    }
    Object.assign(aim.current, { x, y })
    wait(1)
  }

  return (
    <section className="stage lobby"
      onPointerMove={(event) => { origin.current = `${event.clientX}px ${event.clientY + scrollY}px` }}>
      {layers.map(({ id, entry, origin }, i) => (
        <Shader key={id} of={entry} className={i ? 'fill iris' : 'fill'} style={{ '--origin': origin }}
          onAnimationEnd={(event: React.AnimationEvent) =>
            event.target === event.currentTarget && setLayers((all) => all.slice(all.findIndex((layer) => layer.id === id)))} />
      ))}
      <div className="stage-top">
        <div className="pitch">
          <h1>Hero shaders that don’t need a&nbsp;GPU</h1>
          <p>Animated backgrounds for React and any web app. They run on WebGL or plain JavaScript and draw the same picture.</p>
          <CopyButton className="solid" text={openPrompt()}>Copy agent prompt</CopyButton>
        </div>
        <ul className="index" translate="no" ref={list} onPointerEnter={() => setTouched(true)}>
          {catalog.map((c) => (
            <li key={c.slug}>
              <button type="button" aria-pressed={c === entry} onFocus={() => setTouched(true)}
                // detail is 0 when the click came from the keyboard, which gets the change without the show.
                onClick={(event) => take(c, event.detail > 0)}
                onPointerEnter={(event) => settle(event, c)}
                onPointerMove={(event) => settle(event, c)}
                onPointerLeave={pass}>
                {c.name}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <Link to={`/components/${entry.slug}`} viewTransition className="stage-name" aria-label={`View ${entry.name}`}>
        <span className="about">{entry.about} <u>View {entry.name}</u></span>
        <Billboard>{entry.name}</Billboard>
      </Link>
    </section>
  )
}

/** One picture, two renderers. The words are wiped by the same edge as the shader. */
function Compare({ entry }: { entry: Entry }) {
  const [split, setSplit] = useState(50)
  const [left, setLeft] = useState<Stats>()
  const [right, setRight] = useState<Stats>()
  const gpu = left?.renderer !== 'cpu' || !left.width
  const size = (stats?: Stats) => (stats?.width ? `${stats.width} × ${stats.height} pixels` : ' ')
  return (
    <section className="compare" style={{ '--split': split / 100 } as CSSProperties} aria-label="Compare the renderers">
      <Shader key={entry.slug} of={entry} className="fill half" interactive={false} onStats={setLeft}>
        <p>{gpu ? size(left) : 'No GPU here, so both sides are JavaScript'}</p>
        <Billboard>{gpu ? 'WebGL' : 'No GPU'}</Billboard>
      </Shader>
      <Shader key={`${entry.slug}-cpu`} of={entry} className="fill half other" interactive={false} renderer="cpu" onStats={setRight}>
        <p>{size(right)}, scaled up</p>
        <Billboard>JavaScript</Billboard>
      </Shader>
      <input type="range" min="0" max="100" step="0.5" value={split} aria-label="Move the divider"
        aria-valuetext={`${Math.round(split)}% WebGL, ${Math.round(100 - split)}% JavaScript`}
        onChange={(event) => setSplit(+event.target.value)} />
    </section>
  )
}
