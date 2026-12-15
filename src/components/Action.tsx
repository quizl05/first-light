import type { ComponentPropsWithRef, ReactNode } from 'react'
import type { LinkProps } from 'react-router-dom'
import { TransitionLink } from './TransitionLink.tsx'

type Common = { className?: string; children?: ReactNode }

type AsRouterLink = Common & Omit<LinkProps, 'className' | 'children'> & { href?: never }
type AsAnchor = Common & Omit<ComponentPropsWithRef<'a'>, 'className' | 'children'> & { href: string; to?: never }
type AsButton = Common & Omit<ComponentPropsWithRef<'button'>, 'className' | 'children'> & { href?: never; to?: never }

/** `to` renders a router link (with the page transition), `href` an anchor, neither a button. */
export type ActionProps = AsRouterLink | AsAnchor | AsButton

/** Renders the right element for an action; buttons, pills and round buttons build on it. */
export function Action(props: ActionProps) {
  if (props.to !== undefined) {
    return <TransitionLink {...(props as AsRouterLink)} />
  }
  if (props.href !== undefined) {
    return <a {...(props as AsAnchor)} />
  }
  const { type = 'button', ...rest } = props as AsButton
  return <button type={type} {...rest} />
}
