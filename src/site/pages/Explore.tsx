import { useState } from 'react'
import { Link, useViewTransitionState } from 'react-router'
import type { Renderer } from 'undimmed'
import { catalog, type Entry } from '../lib/catalog'
import { Choice } from '../components/Choice'
import { Shader } from '../components/Shader'
import { useAddress } from '../lib/address'
import { dye, useDye } from '../lib/theme'

export function Explore() {
  const [tone, setTone] = useState<'all' | 'dark' | 'light'>('all')
  const [renderer, setRenderer] = useState<Renderer>('auto')
  const [lit, setLit] = useState(catalog[0])
  useDye(lit)
  useAddress({ ...(tone !== 'all' && { background: tone }), ...(renderer === 'cpu' && { renderer }) }, (saved) => {
    const background = saved.get('background')
    if (background === 'dark' || background === 'light') setTone(background)
    if (saved.get('renderer') === 'cpu') setRenderer('cpu')
  })
  const shown = catalog.filter((c) => tone === 'all' || c.tone === tone)
  return (
    <div className="wall-page">
      <header>
        <h1>Components</h1>
        <p className="hidden" role="status">{shown.length} shown</p>
        <Choice legend="Background" value={tone} onChange={setTone} options={[['all', 'All'], ['dark', 'Dark'], ['light', 'Light']]} />
        <Choice legend="Renderer" value={renderer} onChange={setRenderer} options={[['auto', 'Automatic'], ['cpu', 'JavaScript only']]} />
      </header>
      <ul className="wall" data-tone={tone}>
        {shown.map((c) => <Tile key={c.slug} entry={c} renderer={renderer} onLight={() => setLit(c)} />)}
      </ul>
    </div>
  )
}

function Tile({ entry, renderer, onLight }: { entry: Entry; renderer: Renderer; onLight: () => void }) {
  const to = `/components/${entry.slug}`
  const opening = useViewTransitionState(to)
  return (
    <li>
      <Link to={to} viewTransition onPointerEnter={onLight} onFocus={onLight}
        style={{ ...dye(entry, entry.colors), viewTransitionName: opening ? 'stage' : undefined } as React.CSSProperties}>
        <Shader of={entry} renderer={renderer} className="fill" />
        <h2 translate="no">{entry.name}</h2>
        <p>{entry.about}</p>
      </Link>
    </li>
  )
}
