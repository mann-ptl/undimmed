import { Link } from 'react-router'
import type page from '*.md'
import type { Entry } from '../lib/catalog'
import { Code } from '../components/Code'
import { Shader } from '../components/Shader'
import { useDye } from '../lib/theme'

/** A page written in markdown (content/). */
export function Article({ page: { blocks, headings }, entry, index }: { page: typeof page; entry: Entry; index?: boolean }) {
  useDye(entry)
  // Links, not plain anchors: the router restores the wrong scroll position for history entries it didn't make.
  const list = <ul>{headings.map(({ id, text }) => <li key={id}><Link to={`#${id}`}>{text}</Link></li>)}</ul>
  return (
    <div className="article" data-index={!!index}>
      <div className="band"><Shader of={entry} className="fill" /></div>
      {index && <nav aria-label="On this page">{list}</nav>}
      {index && (
        <details className="contents" onClick={(event) => (event.target as Element).closest('a') && event.currentTarget.removeAttribute('open')}>
          <summary>On this page</summary>
          {list}
        </details>
      )}
      <article>
        {blocks.map((block, i) =>
          'code' in block
            ? <Code key={i} label={block.label}>{block.code}</Code>
            : <div key={i} className="written" dangerouslySetInnerHTML={{ __html: block.html }} />,
        )}
      </article>
    </div>
  )
}
