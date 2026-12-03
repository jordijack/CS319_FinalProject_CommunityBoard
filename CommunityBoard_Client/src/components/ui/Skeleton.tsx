import type { JSX } from 'react'
import type { ViewMode } from '../../store/useUiStore'

/** DaisyUI `skeleton` placeholder. */
export function Skeleton({ className = '' }: { className?: string }): JSX.Element {
  return <div className={`skeleton ${className}`} />
}

export function PostCardSkeleton(): JSX.Element {
  return (
    <div className="card border border-base-300 bg-base-100">
      <div className="card-body gap-3 p-5">
        <div className="flex gap-2">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <div className="mt-2 flex justify-between">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-10" />
        </div>
      </div>
    </div>
  )
}

export function PostGridSkeleton({ count = 6, viewMode = 'grid' }: { count?: number; viewMode?: ViewMode }): JSX.Element {
  return (
    <div
      className={viewMode === 'grid' ? 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3' : 'flex flex-col gap-3'}
      aria-busy="true"
      aria-label="กำลังโหลด"
    >
      {Array.from({ length: count }, (_, i) => (
        <PostCardSkeleton key={i} />
      ))}
    </div>
  )
}

export function PostDetailSkeleton(): JSX.Element {
  return (
    <div className="card border border-base-300 bg-base-100" aria-busy="true">
      <div className="card-body p-6 sm:p-8">
        <div className="flex gap-2">
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>
        <Skeleton className="mt-5 h-8 w-3/4" />
        <Skeleton className="mt-3 h-4 w-48" />
        <div className="mt-8 space-y-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </div>
    </div>
  )
}

export function TableSkeleton({ rows = 8 }: { rows?: number }): JSX.Element {
  return (
    <div className="divide-y divide-base-200" aria-busy="true">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-4 px-4 py-3.5">
          <Skeleton className="h-4 w-8" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="hidden h-5 w-20 rounded-full md:block" />
          <Skeleton className="h-8 w-28" />
        </div>
      ))}
    </div>
  )
}

export function StatsSkeleton(): JSX.Element {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="rounded-box border border-base-300 bg-base-100 p-4">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="mt-3 h-8 w-12" />
        </div>
      ))}
    </div>
  )
}
