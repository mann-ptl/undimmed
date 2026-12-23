import { useState } from 'react'
import type { Entry } from '../lib/catalog'
import type { Tuning } from '../lib/settings'
import { snippet, ways, type Way } from '../lib/snippets'
import { Choice } from './Choice'
import { Code } from './Code'

/** Every way to add a shader, with the current settings filled in. */
export function Install({ entry, tuning, first = 'prompt' }: { entry: Entry; tuning?: Tuning; first?: Way }) {
  const [way, setWay] = useState<Way>(first)
  return (
    <div className="install" data-way={way}>
      <Choice legend="Add it with" value={way} onChange={setWay} options={ways} />
      {snippet(way, entry, tuning).map(({ label, code }) => <Code key={label} label={label}>{code}</Code>)}
    </div>
  )
}
