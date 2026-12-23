// Chooses shaders in the home page's list of names. browser.test.js reads the results.
import { MemoryRouter } from 'react-router'
import { Landing } from '../src/site/pages/Landing'
import '../src/site/site.css'
import { check, equal, react, report, until } from './checks'

const frame = () => new Promise(requestAnimationFrame)
const hero = () => {
  const { root } = react(<MemoryRouter><Landing /></MemoryRouter>)
  const names = [...document.querySelectorAll<HTMLElement>('.index button')]
  return { root, names, current: () => names.find((name) => name.ariaPressed === 'true')?.textContent }
}

await check('home: passing over names keeps the shader, resting on one changes it', async () => {
  const { root, names, current } = hero()
  let under: Element = document.body
  const hover = (next: Element) => {
    const send = (type: string, to: Element, relatedTarget: Element) => to.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType: 'mouse', relatedTarget }))
    send('pointerout', under, next)
    send('pointerover', next, under)
    under = next
  }
  const first = current()
  for (const name of names.slice(1)) {
    hover(name)
    await frame()
  }
  hover(document.body)
  await new Promise((done) => setTimeout(done, 300))
  equal(current(), first, 'shader after passing over')
  hover(names[5])
  await until(() => current() === names[5].textContent, 'the shader changing under a resting mouse')
  root.unmount()
})

await check('home: the line between two names belongs to one of them, whichever is chosen', async () => {
  const { root, names } = hero()
  for (const [i, below] of names.slice(1, 6).entries()) {
    const above = names[i]
    const { left, top } = below.getBoundingClientRect()
    equal(above.getBoundingClientRect().left, left, 'left edge, so the window is wide enough for columns')
    const owners = async (chosen: HTMLElement) => {
      chosen.click()
      await until(() => chosen.ariaPressed === 'true', 'the choice')
      return [-0.75, -0.5, -0.25, 0, 0.25].map((y) => document.elementFromPoint(left + 5, top + y)?.textContent).join()
    }
    equal(await owners(above), await owners(below), `owner of the line under ${above.textContent}`)
  }
  root.unmount()
})

await report()
