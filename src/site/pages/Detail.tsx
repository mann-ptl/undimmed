import { useEffect, useState, type CSSProperties } from 'react'
import { Link, useParams } from 'react-router'
import type { Stats } from 'undimmed'
import { Billboard } from '../components/Billboard'
import { Choice } from '../components/Choice'
import { Code, CopyButton } from '../components/Code'
import { Install } from '../components/Install'
import { Shader } from '../components/Shader'
import { useAddress } from '../lib/address'
import { catalog, chosen, type Entry } from '../lib/catalog'
import { defaults, fromAddress, ranges, table, toAddress } from '../lib/settings'
import { prompt, snippet } from '../lib/snippets'
import { dye, useDye } from '../lib/theme'
import { NotFound } from './NotFound'

export function Detail() {
  const { slug } = useParams()
  const index = catalog.findIndex((c) => c.slug === slug)
  // Keyed so that controls start fresh on each component.
  return index < 0 ? <NotFound /> : <Component key={slug} entry={catalog[index]} next={catalog[(index + 1) % catalog.length]} />
}

function Component({ entry, next }: { entry: Entry; next: Entry }) {
  const [tuning, setTuning] = useState(() => defaults(entry))
  const [bare, setBare] = useState(false)
  const [stats, setStats] = useState<Stats>()
  const { colors, values, renderer } = tuning
  useDye(entry, colors)
  useEffect(() => void (chosen.entry = entry), [entry])
  const address = toAddress(entry, tuning)
  useAddress(address, (saved) => setTuning(fromAddress(entry, saved)))

  return (
    <>
      <section className="stage bench" data-bare={bare} data-recolored={'colors' in address}>
        <Shader of={entry} className="fill" colors={colors} renderer={renderer} onStats={setStats} {...values} />
        <Link className="back" to="/components" viewTransition>All components</Link>
        <div className="stage-name">
          <span className="about">{entry.kind}</span>
          <Billboard as="h1">{entry.name}</Billboard>
        </div>
        <form className="panel" aria-label={`${entry.name} settings`} onSubmit={(event) => event.preventDefault()}>
          <div className="swatches" style={{ '--n': colors.length } as CSSProperties}>
            {colors.map((color, i) => (
              <label key={i} title={entry.colorNames[i]} style={{ '--i': i } as CSSProperties}>
                <input type="color" value={color} aria-label={entry.colorNames[i]} onChange={(event) => setTuning({ ...tuning, colors: colors.with(i, event.target.value) })} />
              </label>
            ))}
          </div>
          {Object.entries(ranges(entry)).map(([key, [, min, max]]) => {
            const step = max - min > 8 ? 1 : 0.01
            return (
              <label key={key} className="slider">
                <span>{key}</span>
                <output>{values[key].toFixed(step === 1 ? 0 : 2)}</output>
                <input type="range" min={min} max={max} step={step} value={values[key]}
                  onChange={(event) => setTuning({ ...tuning, values: { ...values, [key]: +event.target.value } })} />
              </label>
            )
          })}
          <Choice legend="Renderer" value={renderer} onChange={(renderer) => setTuning({ ...tuning, renderer })} options={[['auto', 'Automatic'], ['cpu', 'JavaScript']]} />
          <p className="readout">
            {stats?.width
              ? `${stats.renderer === 'webgl' ? 'WebGL' : 'JavaScript'}, ${stats.width} × ${stats.height}, ${Math.round((stats.width * stats.height * 8) / 1024)}\u00a0KB, ${stats.ms.toFixed(1)}\u00a0ms`
              : 'Starting…'}
          </p>
          <div className="panel-copy">
            <CopyButton className="solid" text={prompt(entry, tuning)}>Copy prompt</CopyButton>
            <CopyButton text={snippet('react', entry, tuning)[1].code}>Copy React</CopyButton>
          </div>
          <div className="panel-foot">
            <button type="button" onClick={() => setTuning(defaults(entry))}>Reset</button>
            <button type="button" onClick={() => setBare(!bare)}>{bare ? 'Show name' : 'Hide name'}</button>
          </div>
        </form>
      </section>

      <section className="sheet docs">
        <div>
          <h2>{entry.kind}</h2>
          <p className="lead">{entry.about} {entry.detail}</p>
        </div>
        <div>
          <h2>Add {entry.name}</h2>
          <Install entry={entry} tuning={tuning} />
        </div>
        <div>
          <h2>Settings</h2>
          <div className="scroll" tabIndex={0} role="region" aria-label="Settings">
            <table>
              <thead><tr><th>Setting</th><th>Default</th><th>Accepts</th></tr></thead>
              <tbody>
                {table(entry).map(({ name, value, accepts }) => <tr key={name}><td translate="no">{name}</td><td>{value}</td><td>{accepts}</td></tr>)}
              </tbody>
            </table>
          </div>
          <p>In React, anything else, such as className or style, goes to the wrapping div. In HTML, all of these except onStats are attributes.</p>
        </div>
        <div>
          <h2>The whole shader</h2>
          <Code label={`${entry.slug}.glsl`}>{entry.source.trimEnd()}</Code>
        </div>
      </section>

      <Link className="next" to={`/components/${next.slug}`} viewTransition aria-label={`Next: ${next.name}`} style={dye(next, next.colors) as CSSProperties}>
        <Shader of={next} className="fill" />
        <span className="about">Next</span>
        <Billboard>{next.name}</Billboard>
      </Link>
    </>
  )
}
