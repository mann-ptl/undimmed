import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'
import config from '../../../site.config.js'
import { hasContact, pageAt } from '../lib/sitemap'
import { Scrollbar } from './Scrollbar'
import { Motion } from './Shader'
import { ToTop } from './ToTop'

export function Layout() {
  const [paused, setPaused] = useState(false)
  const { pathname } = useLocation()
  const main = useRef<HTMLElement>(null)
  const first = useRef(true)

  // The server writes the head for the first page. This keeps it right while navigating.
  useEffect(() => {
    if (first.current) return void (first.current = false)
    const page = pageAt(pathname)
    document.title = page.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', page.description)
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', config.url + page.path)
    main.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <Motion value={useMemo(() => ({ paused }), [paused])}>
      <a className="skip" href="#main" onClick={(event) => {
        event.preventDefault()
        main.current?.focus()
      }}>Skip to content</a>
      <header className="bar">
        <Link to="/" className="mark" translate="no" viewTransition>
          <svg viewBox="2 7 60 50" aria-hidden="true"><path d="M11.7 27A20.3 20.3 0 0 1 52.3 27ZM2 27H12A20 20 0 0 0 52 27H62A30 30 0 0 1 2 27Z" /></svg><span>Undimmed</span>
        </Link>
        <nav aria-label="Main">
          <NavLink to="/components" end viewTransition>Components</NavLink>
          <NavLink to="/docs" viewTransition>Docs</NavLink>
          {config.repo && <a className="wide-only" href={config.repo}>GitHub</a>}
          <button type="button" onClick={() => setPaused(!paused)}>
            {paused ? 'Play' : 'Pause'}<span className="wide-only"> motion</span>
          </button>
        </nav>
      </header>
      <main id="main" ref={main} tabIndex={-1}>
        <Outlet />
      </main>
      {/* The button hides as the page arrives at the top, so keyboard focus moves there first. */}
      <ToTop onClick={() => main.current?.focus({ preventScroll: true })} />
      <footer className="foot">
        <p>Undimmed is free under the MIT license.</p>
        <nav aria-label="Footer">
          <Link to="/components" viewTransition>Components</Link>
          <Link to="/docs" viewTransition>Docs</Link>
          <Link to="/about" viewTransition>About</Link>
          <Link to="/privacy" viewTransition>Privacy</Link>
          {hasContact && <Link to="/contact" viewTransition>Contact</Link>}
          {config.repo && <a href={config.repo}>GitHub</a>}
          <a href="/llms.txt">For AI agents</a>
        </nav>
      </footer>
      <Scrollbar />
      <ScrollRestoration />
    </Motion>
  )
}
