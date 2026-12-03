import type { JSX, ReactNode } from 'react'
import { InboxIcon } from './Icons'

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: ReactNode
}): JSX.Element {
  return (
    <div className="flex flex-col items-center rounded-box border border-dashed border-base-300 bg-base-100 px-6 py-12 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-base-200 text-slate-400">
        <InboxIcon className="size-6" />
      </span>
      <h3 className="mt-4 font-semibold text-slate-800">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
