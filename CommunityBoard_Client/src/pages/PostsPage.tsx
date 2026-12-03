import type { JSX } from 'react'
import { PostCard } from '../components/posts/PostCard'
import { PostFilters } from '../components/posts/PostFilters'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorState } from '../components/ui/ErrorState'
import { GridIcon, ListIcon } from '../components/ui/Icons'
import { Pagination } from '../components/ui/Pagination'
import { PostGridSkeleton } from '../components/ui/Skeleton'
import { usePostsList } from '../hooks/usePosts'
import { useUiStore, type ViewMode } from '../store/useUiStore'

/** Master page: /posts */
export function PostsPage(): JSX.Element {
  const filters = useUiStore((s) => s.filters.board)
  const setFilters = useUiStore((s) => s.setFilters)
  const resetFilters = useUiStore((s) => s.resetFilters)
  const viewMode = useUiStore((s) => s.viewMode)
  const setViewMode = useUiStore((s) => s.setViewMode)
  const openCreateModal = useUiStore((s) => s.openCreateModal)

  const { data, isPending, isError, error, refetch, isRefetching, isPlaceholderData, isFetching } =
    usePostsList(filters)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">กระดานโพสต์</h1>
          <p className="mt-1 text-sm text-slate-500">
            {data ? `${data.meta.total} โพสต์` : 'กำลังโหลด...'}
            {isFetching && !isPending && <span className="ml-2 text-brand-600">· กำลังอัปเดต</span>}
          </p>
        </div>
        <ViewToggle value={viewMode} onChange={setViewMode} />
      </div>

      <PostFilters scope="board" />

      {isPending ? (
        <PostGridSkeleton viewMode={viewMode} />
      ) : isError ? (
        <ErrorState error={error} onRetry={() => void refetch()} retrying={isRefetching} />
      ) : data.data.length === 0 ? (
        <EmptyState
          title="ไม่พบโพสต์"
          description="ลองเปลี่ยนคำค้นหาหรือตัวกรอง หรือเริ่มสร้างโพสต์แรกของคุณ"
          action={
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => resetFilters('board')}>
                ล้างตัวกรอง
              </Button>
              <Button onClick={openCreateModal}>สร้างโพสต์</Button>
            </div>
          }
        />
      ) : (
        <>
          <div
            className={`transition-opacity ${isPlaceholderData ? 'opacity-60' : ''} ${viewMode === 'grid' ? 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3' : 'flex flex-col gap-3'}`}
          >
            {data.data.map((post) => (
              <PostCard key={post.id} post={post} viewMode={viewMode} />
            ))}
          </div>
          <Pagination
            meta={data.meta}
            disabled={isPlaceholderData}
            onPageChange={(page) => {
              setFilters('board', { page })
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          />
        </>
      )}
    </div>
  )
}

function ViewToggle({ value, onChange }: { value: ViewMode; onChange: (v: ViewMode) => void }): JSX.Element {
  const opts = [
    { mode: 'grid', label: 'มุมมองตาราง', Icon: GridIcon },
    { mode: 'list', label: 'มุมมองรายการ', Icon: ListIcon },
  ] as const
  return (
    <div className="flex self-start rounded-lg bg-white p-1 ring-1 ring-slate-200 sm:self-auto" role="group">
      {opts.map(({ mode, label, Icon }) => (
        <button
          key={mode}
          onClick={() => onChange(mode)}
          aria-pressed={value === mode}
          aria-label={label}
          className={`rounded-md p-1.5 ${value === mode ? 'bg-brand-50 text-brand-700' : 'text-slate-400 hover:text-slate-600'}`}
        >
          <Icon className="size-5" />
        </button>
      ))}
    </div>
  )
}
