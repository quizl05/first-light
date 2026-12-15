import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router-dom'

type Common = { className?: string; children?: ReactNode }

type AsRouterLink = Common & Omit<LinkProps, 'className' | 'children'> & { href?: never }
type AsAnchor = Common &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'children'> & { href: string; to?: never }
type AsButton = Common &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'> & { href?: never; to?: never }

/** `to` renders a router Link, `href` an anchor, neither a button. */
export type ActionProps = AsRouterLink | AsAnchor | AsButton

/** Renders the right element for an action; buttons, pills and round buttons build on it. */
export function Action(props: ActionProps) {
  if (props.to !== undefined) {
    return <Link {...(props as AsRouterLink)} />
  }
  if (props.href !== undefined) {
    return <a {...(props as AsAnchor)} />
  }
  const { type = 'button', ...rest } = props as AsButton
  return <button type={type} {...rest} />
}
