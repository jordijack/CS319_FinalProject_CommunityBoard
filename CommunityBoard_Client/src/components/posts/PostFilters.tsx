import { useEffect, useState, type JSX } from 'react'
import { CATEGORY_LABEL, SORT_LABEL, STATUS_LABEL } from '../../lib/format'
import { useUiStore, type FilterScope } from '../../store/useUiStore'
import {
  POST_CATEGORIES,
  POST_SORTS,
  POST_STATUSES,
  type PostCategory,
  type PostSort,
  type PostStatus,
} from '../../types/post'
import { SearchIcon } from '../ui/Icons'

export function PostFilters({ scope }: { scope: FilterScope }): JSX.Element {
  const filters = useUiStore((s) => s.filters[scope])
  const setFilters = useUiStore((s) => s.setFilters)
  const resetFilters = useUiStore((s) => s.resetFilters)

  // Local, ephemeral input text; committed to the global store after a short debounce.
  const [search, setSearch] = useState(filters.search)
  useEffect(() => {
    if (search === filters.search) return
    const t = window.setTimeout(() => setFilters(scope, { search }), 350)
    return () => window.clearTimeout(t)
  }, [search, filters.search, scope, setFilters])

  const hasFilters = filters.search || filters.status || filters.category || filters.sort !== 'newest'

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_auto_auto_auto_auto]">
      <label className="input w-full sm:col-span-2 lg:col-span-1">
        <SearchIcon className="size-4 text-slate-400" />
        <span className="sr-only">ค้นหา</span>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ค้นหาหัวข้อ เนื้อหา หรือผู้เขียน..."
          className="grow"
        />
      </label>
      <select
        aria-label="กรองตามสถานะ"
        className="select w-full"
        value={filters.status}
        onChange={(e) => setFilters(scope, { status: e.target.value as PostStatus | '' })}
      >
        <option value="">ทุกสถานะ</option>
        {POST_STATUSES.map((s) => (
          <option key={s} value={s}>
            {STATUS_LABEL[s]}
          </option>
        ))}
      </select>
      <select
        aria-label="กรองตามหมวดหมู่"
        className="select w-full"
        value={filters.category}
        onChange={(e) => setFilters(scope, { category: e.target.value as PostCategory | '' })}
      >
        <option value="">ทุกหมวดหมู่</option>
        {POST_CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {CATEGORY_LABEL[c]}
          </option>
        ))}
      </select>
      <select
        aria-label="เรียงลำดับ"
        className="select w-full"
        value={filters.sort}
        onChange={(e) => setFilters(scope, { sort: e.target.value as PostSort })}
      >
        {POST_SORTS.map((s) => (
          <option key={s} value={s}>
            {SORT_LABEL[s]}
          </option>
        ))}
      </select>
      <button
        onClick={() => {
          setSearch('')
          resetFilters(scope)
        }}
        disabled={!hasFilters}
        className="btn btn-ghost font-normal text-slate-500 disabled:invisible"
      >
        ล้างตัวกรอง
      </button>
    </div>
  )
}
