import type { JSX } from 'react'

/** DaisyUI loading spinner. */
export function Spinner({ className = '' }: { className?: string }): JSX.Element {
  return <span className={`loading loading-spinner ${className}`} aria-hidden="true" />
}
