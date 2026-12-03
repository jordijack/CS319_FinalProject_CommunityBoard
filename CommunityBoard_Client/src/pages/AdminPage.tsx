import { useState, type JSX } from 'react'
import { Link } from 'react-router'
import { PostFilters } from '../components/posts/PostFilters'
import { StatusSelect } from '../components/posts/StatusSelect'
import { CategoryBadge } from '../components/ui/Badges'
import { Button } from '../components/ui/Button'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorState } from '../components/ui/ErrorState'
import { EditIcon, PlusIcon, TrashIcon } from '../components/ui/Icons'
import { Pagination } from '../components/ui/Pagination'
import { StatsSkeleton, TableSkeleton } from '../components/ui/Skeleton'
import { useDeletePost, useDeletePosts, usePostStats, usePostsList } from '../hooks/usePosts'
import { CATEGORY_LABEL, formatDate } from '../lib/format'
import { useCurrentUser } from '../hooks/useAuth'
import { useUiStore } from '../store/useUiStore'
import { POST_CATEGORIES, type Post, type PostFilters as Filters } from '../types/post'
import { StatCard } from './HomePage'

/** Management page: /admin — any logged-in user (there are no roles). */
export function AdminPage(): JSX.Element {
  const { user, isLoading } = useCurrentUser()

  if (isLoading) return <TableSkeleton rows={6} />
  if (!user) {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">จัดการระบบ</h1>
          <p className="mt-1 text-sm text-slate-500">สร้าง แก้ไข เปลี่ยนสถานะ และลบโพสต์ทั้งหมด</p>
        </div>
        <EmptyState
          title="กรุณาเข้าสู่ระบบ"
          description="เข้าสู่ระบบเพื่อเพิ่ม แก้ไข เปลี่ยนสถานะ และลบโพสต์"
          action={
            <div className="flex gap-2">
              <Link to="/login" state={{ from: '/admin' }} className="btn btn-primary">
                เข้าสู่ระบบ
              </Link>
              <Link to="/register" state={{ from: '/admin' }} className="btn btn-outline">
                สมัครสมาชิก
              </Link>
            </div>
          }
        />
      </div>
    )
  }
  return <AdminDashboard />
}

/** Full CRUD over all posts in one table. */
function AdminDashboard(): JSX.Element {
  const filters = useUiStore((s) => s.filters.admin)
  const setFilters = useUiStore((s) => s.setFilters)
  const openCreateModal = useUiStore((s) => s.openCreateModal)
  const openEditModal = useUiStore((s) => s.openEditModal)

  const stats = usePostStats()
  const list = usePostsList(filters)
  const deletePost = useDeletePost()
  const [pendingDelete, setPendingDelete] = useState<Post | null>(null)

  // ---- Bulk selection ----
  // The selection remembers which filters/page it was made on and is ignored once those change.
  // It is also limited to the rows on screen, so a post the user can't see is never deleted.
  const deletePosts = useDeletePosts()
  const [confirmBulk, setConfirmBulk] = useState(false)
  const [selection, setSelection] = useState<{ filters: Filters; ids: number[] }>({ filters, ids: [] })
  const rows = list.data?.data ?? []
  const selectedIds =
    selection.filters === filters && !list.isPlaceholderData
      ? rows.filter((p) => selection.ids.includes(p.id)).map((p) => p.id)
      : []
  const allSelected = rows.length > 0 && selectedIds.length === rows.length
  const selectionDisabled = list.isPlaceholderData || deletePosts.isPending

  const select = (ids: number[]): void => setSelection({ filters, ids })
  const toggleOne = (id: number): void =>
    select(selectedIds.includes(id) ? selectedIds.filter((x) => x !== id) : [...selectedIds, id])

  /** Deleting every row of the last page would leave the user on a page that no longer exists. */
  const leaveEmptiedPage = (deletedRows: number): void => {
    const isLastPage = filters.page >= (list.data?.meta.totalPages ?? 1)
    if (isLastPage && filters.page > 1 && deletedRows >= rows.length) setFilters('admin', { page: filters.page - 1 })
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">จัดการระบบ</h1>
          <p className="mt-1 text-sm text-slate-500">สร้าง แก้ไข เปลี่ยนสถานะ และลบโพสต์ทั้งหมด</p>
        </div>
        <Button onClick={openCreateModal}>
          <PlusIcon className="size-4" /> สร้างโพสต์
        </Button>
      </div>


      {stats.isPending ? (
        <StatsSkeleton />
      ) : stats.isError ? (
        <ErrorState error={stats.error} onRetry={() => void stats.refetch()} retrying={stats.isRefetching} />
      ) : (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard label="ทั้งหมด" value={stats.data.total} />
            <StatCard label="เผยแพร่แล้ว" value={stats.data.byStatus.PUBLISHED} tone="text-emerald-600" />
            <StatCard label="ฉบับร่าง" value={stats.data.byStatus.DRAFT} tone="text-amber-600" />
            <StatCard label="เก็บถาวร" value={stats.data.byStatus.ARCHIVED} tone="text-slate-500" />
          </div>
          <div className="flex flex-wrap gap-2 text-xs text-slate-500">
            {POST_CATEGORIES.map((c) => (
              <span key={c} className="rounded-full bg-white px-2.5 py-1 ring-1 ring-slate-200">
                {CATEGORY_LABEL[c]} <span className="font-semibold text-slate-700">{stats.data.byCategory[c]}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      <PostFilters scope="admin" />

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {list.isPending ? (
          <TableSkeleton rows={filters.limit} />
        ) : list.isError ? (
          <div className="p-4">
            <ErrorState error={list.error} onRetry={() => void list.refetch()} retrying={list.isRefetching} />
          </div>
        ) : list.data.data.length === 0 ? (
          <div className="p-4">
            <EmptyState title="ไม่พบโพสต์ที่ตรงกับตัวกรอง" />
          </div>
        ) : (
          <div className={`transition-opacity ${list.isPlaceholderData ? 'opacity-60' : ''}`}>
            {/* Bulk selection toolbar (shared by the desktop table and the mobile cards) */}
            <div
              className={`flex min-h-14 flex-wrap items-center gap-x-4 gap-y-2 border-b border-slate-200 px-4 py-2 ${selectedIds.length > 0 ? 'bg-brand-50' : ''}`}
            >
              <label className="flex cursor-pointer items-center gap-3 text-sm text-slate-700">
                <input
                  type="checkbox"
                  className="checkbox checkbox-primary checkbox-sm rounded"
                  checked={allSelected}
                  disabled={selectionDisabled}
                  ref={(el) => {
                    if (el) el.indeterminate = selectedIds.length > 0 && !allSelected
                  }}
                  onChange={() => select(allSelected ? [] : rows.map((p) => p.id))}
                />
                เลือกทั้งหน้า
              </label>
              {selectedIds.length > 0 && (
                <div className="ml-auto flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium text-brand-700" aria-live="polite">
                    เลือกแล้ว {selectedIds.length} โพสต์
                  </span>
                  <Button variant="ghost" size="sm" onClick={() => select([])} disabled={selectionDisabled}>
                    ยกเลิก
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => setConfirmBulk(true)} disabled={selectionDisabled}>
                    <TrashIcon className="size-4" /> ลบที่เลือก
                  </Button>
                </div>
              )}
            </div>

            {/* Desktop table */}
            <table className="hidden w-full text-left text-sm md:table">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="w-12 py-3 pl-4">
                    <span className="sr-only">เลือก</span>
                  </th>
                  <th className="px-4 py-3 font-medium">#</th>
                  <th className="px-4 py-3 font-medium">หัวข้อ</th>
                  <th className="px-4 py-3 font-medium">หมวดหมู่</th>
                  <th className="px-4 py-3 font-medium">สถานะ</th>
                  <th className="hidden px-4 py-3 font-medium lg:table-cell">วันที่</th>
                  <th className="px-4 py-3 text-right font-medium">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {list.data.data.map((post) => (
                  <tr
                    key={post.id}
                    className={selectedIds.includes(post.id) ? 'bg-brand-50/60' : 'hover:bg-slate-50/60'}
                  >
                    <td className="py-3 pl-4">
                      <RowCheckbox
                        post={post}
                        checked={selectedIds.includes(post.id)}
                        disabled={selectionDisabled}
                        onToggle={toggleOne}
                      />
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-400">{post.id}</td>
                    <td className="max-w-xs px-4 py-3">
                      <Link to={`/posts/${post.id}`} className="line-clamp-1 font-medium text-slate-800 hover:text-brand-700">
                        {post.title}
                      </Link>
                      <span className="text-xs text-slate-400">{post.authorName}</span>
                    </td>
                    <td className="px-4 py-3">
                      <CategoryBadge category={post.category} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusSelect post={post} />
                    </td>
                    <td className="hidden whitespace-nowrap px-4 py-3 text-slate-500 lg:table-cell">
                      {formatDate(post.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <RowActions
                        onEdit={() => openEditModal(post.id)}
                        onDelete={() => setPendingDelete(post)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Mobile cards */}
            <ul className="divide-y divide-slate-100 md:hidden">
              {list.data.data.map((post) => (
                <li
                  key={post.id}
                  className={`flex flex-col gap-3 p-4 ${selectedIds.includes(post.id) ? 'bg-brand-50/60' : ''}`}
                >
                  <div className="flex items-start gap-3">
                    <RowCheckbox
                      post={post}
                      checked={selectedIds.includes(post.id)}
                      disabled={selectionDisabled}
                      onToggle={toggleOne}
                    />
                    <Link to={`/posts/${post.id}`} className="min-w-0 flex-1 font-medium text-slate-800">
                      <span className="mr-1.5 font-mono text-xs text-slate-400">#{post.id}</span>
                      {post.title}
                    </Link>
                    <CategoryBadge category={post.category} />
                  </div>
                  <p className="text-xs text-slate-400">
                    {post.authorName} · {formatDate(post.createdAt)}
                  </p>
                  <div className="flex items-center justify-between gap-2">
                    <StatusSelect post={post} />
                    <RowActions
                      onEdit={() => openEditModal(post.id)}
                      onDelete={() => setPendingDelete(post)}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {list.data && list.data.data.length > 0 && (
        <Pagination
          meta={list.data.meta}
          disabled={list.isPlaceholderData}
          onPageChange={(page) => setFilters('admin', { page })}
        />
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="ยืนยันการลบโพสต์"
        message={pendingDelete ? `“${pendingDelete.title}” จะถูกลบถาวรและไม่สามารถกู้คืนได้` : ''}
        confirmLabel="ลบโพสต์"
        loading={deletePost.isPending}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (!pendingDelete) return
          deletePost.mutate(pendingDelete.id, {
            onSuccess: () => leaveEmptiedPage(1),
            onSettled: () => setPendingDelete(null),
          })
        }}
      />

      <ConfirmDialog
        open={confirmBulk && selectedIds.length > 0}
        title={`ลบ ${selectedIds.length} โพสต์ที่เลือก?`}
        message={`โพสต์ที่เลือก ${selectedIds.length} รายการจะถูกลบถาวรและไม่สามารถกู้คืนได้ รวมถึงการถูกใจและการบันทึกของโพสต์เหล่านั้น`}
        confirmLabel={`ลบ ${selectedIds.length} โพสต์`}
        loading={deletePosts.isPending}
        onCancel={() => setConfirmBulk(false)}
        onConfirm={() =>
          deletePosts.mutate(selectedIds, {
            onSuccess: () => {
              select([])
              leaveEmptiedPage(selectedIds.length)
            },
            onSettled: () => setConfirmBulk(false),
          })
        }
      />
    </div>
  )
}

function RowCheckbox({
  post,
  checked,
  disabled,
  onToggle,
}: {
  post: Post
  checked: boolean
  disabled: boolean
  onToggle: (id: number) => void
}): JSX.Element {
  return (
    <input
      type="checkbox"
      className="checkbox checkbox-primary checkbox-sm rounded"
      aria-label={`เลือกโพสต์ ${post.title}`}
      checked={checked}
      disabled={disabled}
      onChange={() => onToggle(post.id)}
    />
  )
}

function RowActions({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }): JSX.Element {
  return (
    <div className="flex justify-end gap-1">
      <Button variant="ghost" size="sm" onClick={onEdit} aria-label="แก้ไข">
        <EditIcon className="size-4" />
        <span className="hidden lg:inline">แก้ไข</span>
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={onDelete}
        className="text-rose-600 hover:bg-rose-50"
        aria-label="ลบ"
      >
        <TrashIcon className="size-4" />
        <span className="hidden lg:inline">ลบ</span>
      </Button>
    </div>
  )
}
