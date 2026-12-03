import type { JSX } from 'react'
import { Link } from 'react-router'
import { PostCard } from '../components/posts/PostCard'
import { Button } from '../components/ui/Button'
import { ErrorState } from '../components/ui/ErrorState'
import { PostGridSkeleton, StatsSkeleton } from '../components/ui/Skeleton'
import { usePostStats, usePostsList } from '../hooks/usePosts'
import { useUiStore } from '../store/useUiStore'
import { DEFAULT_FILTERS } from '../store/useUiStore'

const LATEST_FILTERS = { ...DEFAULT_FILTERS, status: 'PUBLISHED', limit: 3 } as const

export function HomePage(): JSX.Element {
  const openCreateModal = useUiStore((s) => s.openCreateModal)
  const stats = usePostStats()
  const latest = usePostsList(LATEST_FILTERS)

  return (
    <div className="flex flex-col gap-10">
      <section className="rounded-3xl bg-gradient-to-br from-brand-600 to-brand-700 px-6 py-10 text-white sm:px-10 sm:py-14">
        <p className="text-sm font-medium text-brand-100">กระดานข่าวสารชุมชน</p>
        <h1 className="mt-2 max-w-2xl text-3xl font-bold leading-tight sm:text-4xl">
          ประกาศ กิจกรรม และข่าวสาร
        </h1>
        <p className="mt-3 max-w-xl text-brand-100">
          สร้าง แก้ไข และติดตามโพสต์ในชุมชนได้ทันที ข้อมูลอัปเดตอัตโนมัติโดยไม่ต้องรีเฟรชหน้า
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/posts"
            className="inline-flex h-10 items-center rounded-lg bg-white px-4 text-sm font-medium text-brand-700 hover:bg-brand-50"
          >
            ดูโพสต์ทั้งหมด
          </Link>
          <Button variant="ghost" className="text-white ring-1 ring-white/40 hover:bg-white/10" onClick={openCreateModal}>
            สร้างโพสต์ใหม่
          </Button>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-slate-900">ภาพรวม</h2>
        {stats.isPending ? (
          <StatsSkeleton />
        ) : stats.isError ? (
          <ErrorState error={stats.error} onRetry={() => void stats.refetch()} retrying={stats.isRefetching} />
        ) : (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard label="โพสต์ทั้งหมด" value={stats.data.total} />
            <StatCard label="เผยแพร่แล้ว" value={stats.data.byStatus.PUBLISHED} tone="text-emerald-600" />
            <StatCard label="ฉบับร่าง" value={stats.data.byStatus.DRAFT} tone="text-amber-600" />
            <StatCard label="เก็บถาวร" value={stats.data.byStatus.ARCHIVED} tone="text-slate-500" />
          </div>
        )}
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="text-lg font-semibold text-slate-900">โพสต์ล่าสุด</h2>
          <Link to="/posts" className="text-sm font-medium text-brand-600 hover:text-brand-700">
            ดูทั้งหมด →
          </Link>
        </div>
        {latest.isPending ? (
          <PostGridSkeleton count={3} />
        ) : latest.isError ? (
          <ErrorState error={latest.error} onRetry={() => void latest.refetch()} retrying={latest.isRefetching} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {latest.data.data.map((post) => (
              <PostCard key={post.id} post={post} viewMode="grid" />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export function StatCard({ label, value, tone = 'text-slate-900' }: { label: string; value: number; tone?: string }): JSX.Element {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <p className="text-sm text-slate-500">{label}</p>
      <p className={`mt-1 text-3xl font-bold tabular-nums ${tone}`}>{value}</p>
    </div>
  )
}
