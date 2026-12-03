import type { JSX } from 'react'
import type { PaginationMeta } from '../../types/api'

interface PaginationProps {
  meta: PaginationMeta
  onPageChange: (page: number) => void
  disabled?: boolean
}

/** DaisyUI `join` pagination. */
export function Pagination({ meta, onPageChange, disabled = false }: PaginationProps): JSX.Element {
  const { page, totalPages, total, limit } = meta
  const from = total === 0 ? 0 : (page - 1) * limit + 1
  const to = Math.min(page * limit, total)

  return (
    <nav className="flex flex-col items-center justify-between gap-3 sm:flex-row" aria-label="เปลี่ยนหน้า">
      <p className="text-sm text-slate-500">
        แสดง <span className="font-medium text-slate-700">{from}</span>–
        <span className="font-medium text-slate-700">{to}</span> จาก{' '}
        <span className="font-medium text-slate-700">{total}</span> รายการ
      </p>
      <div className="join">
        <button
          className="btn btn-sm join-item"
          disabled={disabled || page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          ก่อนหน้า
        </button>
        <span className="btn btn-sm join-item pointer-events-none min-w-16 bg-base-100 tabular-nums">
          {page} / {totalPages}
        </span>
        <button
          className="btn btn-sm join-item"
          disabled={disabled || page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          ถัดไป
        </button>
      </div>
    </nav>
  )
}
