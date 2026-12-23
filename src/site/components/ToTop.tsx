import { useEffect, useState } from 'react'

/** Appears once the first screen is behind you, and rests above the footer. */
export function ToTop({ onClick }: { onClick: () => void }) {
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const check = () => setShown(scrollY > innerHeight)
    check()
    addEventListener('scroll', check, { passive: true })
    return () => removeEventListener('scroll', check)
  }, [])
  return (
    <div className="to-top" data-shown={shown}>
      <button type="button" aria-label="Back to top" onClick={() => {
        scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
        onClick()
      }}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V5M5 12l7-7 7 7" /></svg>
      </button>
    </div>
  )
}
