/** Small line icons, 20px, stroked in currentColor. Decorative: the control carries the label. */
type IconProps = { className?: string }

const base = {
  viewBox: '0 0 20 20',
  width: 20,
  height: 20,
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.3,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  focusable: false,
} as const

export function InstagramIcon({ className }: IconProps) {
  return (
    <svg {...base} aria-hidden="true" className={className}>
      <rect x="3.5" y="3.5" width="13" height="13" rx="3.75" />
      <circle cx="10" cy="10" r="3" />
      <circle cx="13.9" cy="6.1" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function LocationIcon({ className }: IconProps) {
  return (
    <svg {...base} aria-hidden="true" className={className}>
      <path d="M10 17.5s5.25-4.9 5.25-9.25a5.25 5.25 0 0 0-10.5 0C4.75 12.6 10 17.5 10 17.5Z" />
      <circle cx="10" cy="8.25" r="1.9" />
    </svg>
  )
}

export function LinesIcon({ className }: IconProps) {
  return (
    <svg {...base} aria-hidden="true" className={className}>
      <path d="M4 7.5h12M4 12.5h12" />
    </svg>
  )
}

/** Menu card: three lines, the last one shorter. */
export function MenuIcon({ className }: IconProps) {
  return (
    <svg {...base} aria-hidden="true" className={className}>
      <path d="M4 6.5h12M4 10h12M4 13.5h8" />
    </svg>
  )
}

export function InfoIcon({ className }: IconProps) {
  return (
    <svg {...base} aria-hidden="true" className={className}>
      <circle cx="10" cy="10" r="6.75" />
      <path d="M10 9v4.5" />
      <circle cx="10" cy="6.6" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function ClockIcon({ className }: IconProps) {
  return (
    <svg {...base} aria-hidden="true" className={className}>
      <circle cx="10" cy="10" r="6.75" />
      <path d="M10 6.25V10l2.5 1.75" />
    </svg>
  )
}

export function CloseIcon({ className }: IconProps) {
  return (
    <svg {...base} aria-hidden="true" className={className}>
      <path d="m5.5 5.5 9 9M14.5 5.5l-9 9" />
    </svg>
  )
}
