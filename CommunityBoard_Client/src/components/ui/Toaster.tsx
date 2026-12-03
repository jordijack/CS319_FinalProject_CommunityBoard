import type { JSX } from 'react'
import { useUiStore, type ToastType } from '../../store/useUiStore'
import { CloseIcon } from './Icons'

const ALERT: Record<ToastType, string> = {
  success: 'alert-success',
  error: 'alert-error',
  info: 'alert-info',
}

/** DaisyUI `toast` + `alert` stack driven by the Zustand UI store. */
export function Toaster(): JSX.Element {
  const toasts = useUiStore((s) => s.toasts)
  const dismiss = useUiStore((s) => s.dismissToast)

  return (
    <div aria-live="polite" className="toast toast-end toast-bottom z-50">
      {toasts.map((t) => (
        <div
          key={t.id}
          role={t.type === 'error' ? 'alert' : 'status'}
          className={`alert alert-soft max-w-sm text-sm shadow-lg ${ALERT[t.type]}`}
        >
          <span className="whitespace-normal">{t.message}</span>
          <button onClick={() => dismiss(t.id)} className="btn btn-ghost btn-xs btn-circle" aria-label="ปิดการแจ้งเตือน">
            <CloseIcon className="size-4" />
          </button>
        </div>
      ))}
    </div>
  )
}
