import { Link } from 'react-router'
import { Billboard } from '../components/Billboard'
import { Shader } from '../components/Shader'
import { notFound } from '../lib/sitemap'
import { useDye } from '../lib/theme'

export function NotFound() {
  useDye(notFound.entry)
  return (
    <section className="stage missing">
      <Shader of={notFound.entry} className="fill" />
      <div className="stage-name">
        <h1 className="about">There is no page at this address</h1>
        <p className="about">
          <Link to="/" viewTransition>Home</Link>
          <Link to="/components" viewTransition>See all components</Link>
          <Link to="/docs" viewTransition>Read the docs</Link>
        </p>
        <Billboard>Eclipsed</Billboard>
      </div>
    </section>
  )
}
