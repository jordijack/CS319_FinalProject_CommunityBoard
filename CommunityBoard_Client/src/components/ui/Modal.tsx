import { useEffect, type JSX, type ReactNode } from 'react'
import { CloseIcon } from './Icons'

interface ModalProps {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
  size?: 'sm' | 'lg'
}

/** DaisyUI modal: bottom sheet on phones, centred dialog from `sm` up. */
export function Modal({ open, title, onClose, children, size = 'lg' }: ModalProps): JSX.Element | null {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="modal modal-open modal-bottom sm:modal-middle" role="dialog" aria-modal="true" aria-label={title}>
      <div className={`modal-box flex max-h-[92dvh] flex-col p-0 ${size === 'sm' ? 'sm:max-w-md' : 'sm:max-w-2xl'}`}>
        <div className="flex items-center justify-between border-b border-base-200 px-5 py-4">
          <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          <button onClick={onClose} className="btn btn-ghost btn-sm btn-circle" aria-label="ปิด">
            <CloseIcon className="size-5" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-5">{children}</div>
      </div>
      <div className="modal-backdrop bg-slate-900/40" onClick={onClose} />
    </div>
  )
}
