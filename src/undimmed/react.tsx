import { forwardRef, useEffect, useImperativeHandle, useRef, type ComponentPropsWithoutRef, type ForwardedRef } from 'react'
import { attach } from './attach.js'
import type { Shader, ShaderProps, Stats } from './define.js'

export type HeroProps<P extends string = string> = ComponentPropsWithoutRef<'div'> & ShaderProps<P> & {
  /** Called twice a second with the resolution and renderer in use. */
  onStats?: (stats: Stats) => void
}

/** Turns a shader into a React component. */
export function hero<P extends string>(shader: Shader<P>) {
  const own = ['colors', 'speed', 'paused', 'interactive', 'grain', 'renderer', ...Object.keys(shader.params)]

  function Hero({ onStats, style, children, ...rest }: HeroProps<P>, ref: ForwardedRef<HTMLDivElement>) {
    const host = useRef<HTMLDivElement>(null)
    useImperativeHandle(ref, () => host.current!)
    const instance = useRef<ReturnType<typeof attach<P>>>(undefined)
    const div: Record<string, unknown> = { ...rest }
    const props: Record<string, unknown> = {}
    for (const key of own) {
      props[key] = div[key]
      delete div[key]
    }
    const latest = useRef(props)
    latest.current = props

    useEffect(() => {
      instance.current = attach(host.current!, shader, latest.current as ShaderProps<P>)
      return () => instance.current?.remove()
    }, [])

    useEffect(() => instance.current?.update(latest.current as ShaderProps<P>), [JSON.stringify(props)])

    useEffect(() => {
      if (!onStats) return
      const timer = setInterval(() => {
        const stats = instance.current?.stats()
        if (stats) onStats(stats)
      }, 500)
      return () => clearInterval(timer)
    }, [onStats])

    const ground = (props.colors as string[] | undefined)?.[0] ?? shader.colors[0]
    return (
      <div {...div} ref={host} style={{ position: 'relative', isolation: 'isolate', overflow: 'hidden', backgroundColor: ground, ...style }}>
        {/* Never a lone text child: React updates those by replacing everything inside, canvas included. */}
        {null}
        {children}
      </div>
    )
  }

  return Object.assign(forwardRef(Hero as typeof Hero & { displayName?: string }), { displayName: shader.name, shader })
}
