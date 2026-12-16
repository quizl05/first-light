import { Link, useResolvedPath, type LinkProps } from 'react-router-dom'
import { usePageTransition } from '../hooks/usePageTransition.ts'
import { preloadRoute } from '../routes.ts'

/**
 * A router Link that plays the curve transition. It keeps a real href, so modified clicks
 * (new tab, new window) and `target` links behave natively; a plain click hands off to `go()`,
 * which covers the page first and navigates at full cover. Same-page targets navigate directly.
 * Pointing at it or focusing it starts loading the target page's code.
 */
export function TransitionLink({
  to,
  onClick,
  onPointerEnter,
  onFocus,
  replace,
  state,
  target,
  reloadDocument,
  relative,
  ...rest
}: LinkProps) {
  const { go } = usePageTransition()
  const resolved = useResolvedPath(to, { relative })
  const preload = () => void preloadRoute(resolved.pathname).catch(() => {})

  return (
    <Link
      to={to}
      replace={replace}
      state={state}
      target={target}
      reloadDocument={reloadDocument}
      relative={relative}
      {...rest}
      onPointerEnter={(e) => {
        onPointerEnter?.(e)
        preload()
      }}
      onFocus={(e) => {
        onFocus?.(e)
        preload()
      }}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        if (reloadDocument || (target && target !== '_self')) return
        e.preventDefault()
        go(resolved, { replace, state })
      }}
    />
  )
}
