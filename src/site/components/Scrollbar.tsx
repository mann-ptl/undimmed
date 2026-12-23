import { useEffect, useRef, type RefObject } from 'react'

/**
 * Browsers disagree on how much of a native scrollbar can be styled, so this draws one that is the
 * same in all of them. Scrolling itself stays native: wheel, keys, touch and find-in-page are untouched.
 * CSS shows it, and hides the native one, only for a mouse or trackpad with scripts on.
 */
export function Scrollbar({ of, axis = 'y' }: { of?: RefObject<HTMLElement | null>; axis?: 'x' | 'y' }) {
  const bar = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const track = bar.current!
    const thumb = track.firstElementChild as HTMLElement
    const box = of?.current ?? document.documentElement
    const events = of?.current ?? window
    const y = axis === 'y'

    const measure = () => {
      const view = y ? box.clientHeight : box.clientWidth
      const total = y ? box.scrollHeight : box.scrollWidth
      const length = y ? track.clientHeight : track.clientWidth
      const size = Math.min(length, Math.max(40, (length * view) / total))
      return { range: total - view, room: length - size, size }
    }
    const draw = () => {
      const { range, room, size } = measure()
      track.style.visibility = range > 1 ? 'visible' : 'hidden'
      // Safari's rubber band scrolls past the ends.
      const at = range > 1 ? Math.min(1, Math.max(0, (y ? box.scrollTop : box.scrollLeft) / range)) * room : 0
      thumb.style[y ? 'height' : 'width'] = `${size}px`
      thumb.style.translate = y ? `0 ${at}px` : `${at}px 0`
    }

    let grip = 0
    const drag = (event: PointerEvent) => {
      const { range, room } = measure()
      const edge = track.getBoundingClientRect()
      const at = (y ? event.clientY - edge.top : event.clientX - edge.left) - grip
      box.scrollTo({ [y ? 'top' : 'left']: room > 0 ? (at / room) * range : 0, behavior: 'instant' })
    }
    const down = (event: PointerEvent) => {
      if (event.button) return
      const edge = thumb.getBoundingClientRect()
      // Take the thumb where it was grabbed; anywhere else on the track, bring its middle here.
      grip = event.target === thumb ? (y ? event.clientY - edge.top : event.clientX - edge.left) : measure().size / 2
      track.setPointerCapture(event.pointerId)
      track.addEventListener('pointermove', drag)
      drag(event)
    }
    // Safari selects the page's text while dragging, whatever user-select says.
    const still = (event: Event) => event.preventDefault()
    const up = () => track.removeEventListener('pointermove', drag)

    const resize = new ResizeObserver(draw)
    for (const target of of?.current ? [box, ...box.children] : [box, document.body]) resize.observe(target)
    events.addEventListener('scroll', draw, { passive: true })
    window.addEventListener('resize', draw)
    track.addEventListener('pointerdown', down)
    track.addEventListener('mousedown', still)
    track.addEventListener('lostpointercapture', up)
    draw()
    return () => {
      resize.disconnect()
      events.removeEventListener('scroll', draw)
      window.removeEventListener('resize', draw)
      track.removeEventListener('pointerdown', down)
      track.removeEventListener('mousedown', still)
      track.removeEventListener('lostpointercapture', up)
      up()
    }
  }, [])

  return <div ref={bar} className="scrollbar" data-axis={axis} data-page={!of || undefined} aria-hidden="true"><div /></div>
}
