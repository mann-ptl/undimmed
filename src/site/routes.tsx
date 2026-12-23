import type { RouteObject } from 'react-router'
import { Layout } from './components/Layout'
import { pages } from './lib/sitemap'
import { Article } from './pages/Article'
import { Detail } from './pages/Detail'
import { Explore } from './pages/Explore'
import { Landing } from './pages/Landing'
import { NotFound } from './pages/NotFound'

export const routes: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Landing /> },
      { path: '/components', element: <Explore /> },
      { path: '/components/:slug', element: <Detail /> },
      ...pages.flatMap(({ path, article, entry }) => (article ? [{ path, element: <Article page={article} entry={entry} index={path === '/docs'} /> }] : [])),
      { path: '*', element: <NotFound /> },
    ],
  },
]
