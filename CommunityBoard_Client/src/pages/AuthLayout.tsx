import type { JSX, ReactNode } from 'react'

/** Centered card used by the Login and Register pages. */
export function AuthCard({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
}): JSX.Element {
  return (
    <div className="flex justify-center py-6 sm:py-12">
      <div className="card w-full max-w-md border border-base-300 bg-base-100 shadow-sm">
        <div className="card-body gap-5 p-6 sm:p-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
            <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
          </div>
          {children}
          <p className="text-center text-sm text-slate-500">{footer}</p>
        </div>
      </div>
    </div>
  )
}
