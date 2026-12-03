import type { JSX } from 'react'
import { ApiError } from '../../api/http'
import { Button } from './Button'
import { AlertIcon, WifiOffIcon } from './Icons'

interface ErrorStateProps {
  error: unknown
  onRetry?: () => void
  retrying?: boolean
  title?: string
}

/** DaisyUI error alert shown when a query fails (network error vs. HTTP error). */
export function ErrorState({ error, onRetry, retrying = false, title }: ErrorStateProps): JSX.Element {
  const apiError = error instanceof ApiError ? error : null
  const isNetwork = apiError?.isNetworkError ?? false
  const Icon = isNetwork ? WifiOffIcon : AlertIcon
  const message = apiError?.message ?? (error instanceof Error ? error.message : 'เกิดข้อผิดพลาดที่ไม่คาดคิด')

  return (
    <div role="alert" className="alert alert-error alert-soft flex-col items-center gap-2 px-6 py-10 text-center sm:flex-col">
      <Icon className="size-8" />
      <h3 className="font-semibold">{title ?? (isNetwork ? 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้' : 'โหลดข้อมูลไม่สำเร็จ')}</h3>
      <p className="max-w-md text-sm">{message}</p>
      {apiError && apiError.status > 0 && (
        <p className="font-mono text-xs opacity-60">
          HTTP {apiError.status} · {apiError.code}
        </p>
      )}
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-3" onClick={onRetry} loading={retrying}>
          ลองใหม่อีกครั้ง
        </Button>
      )}
    </div>
  )
}
