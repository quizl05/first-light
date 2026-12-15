import { Link, useResolvedPath, type LinkProps } from 'react-router-dom'
import { usePageTransition } from '../hooks/usePageTransition.ts'

/**
 * A router Link that plays the curve transition. It keeps a real href, so modified clicks
 * (new tab, new window) and `target` links behave natively; a plain click hands off to `go()`,
 * which covers the page first and navigates at full cover. Same-page targets navigate directly.
 */
export function TransitionLink({ to, onClick, replace, state, target, reloadDocument, relative, ...rest }: LinkProps) {
  const { go } = usePageTransition()
  const resolved = useResolvedPath(to, { relative })

  return (
    <Link
      to={to}
      replace={replace}
      state={state}
      target={target}
      reloadDocument={reloadDocument}
      relative={relative}
      {...rest}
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
