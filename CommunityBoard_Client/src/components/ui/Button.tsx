import type { ButtonHTMLAttributes, JSX } from 'react'
import { Spinner } from './Spinner'

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost'
type Size = 'sm' | 'md'

/** Maps our semantic variants onto DaisyUI `btn` modifiers. */
const VARIANT: Record<Variant, string> = {
  primary: 'btn-primary',
  secondary: 'btn-outline border-base-300 bg-base-100 font-medium text-slate-700 hover:bg-base-200',
  danger: 'btn-error',
  ghost: 'btn-ghost font-medium text-slate-600',
}

const SIZE: Record<Size, string> = {
  sm: 'btn-sm',
  md: '',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className = '',
  children,
  type = 'button',
  ...rest
}: ButtonProps): JSX.Element {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`btn ${VARIANT[variant]} ${SIZE[size]} ${className}`}
      {...rest}
    >
      {loading && <Spinner className="loading-sm" />}
      {children}
    </button>
  )
}
