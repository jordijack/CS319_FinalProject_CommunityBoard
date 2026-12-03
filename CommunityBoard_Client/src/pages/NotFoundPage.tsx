import type { JSX } from 'react'
import { Link, isRouteErrorResponse, useRouteError } from 'react-router'

export function NotFoundPage(): JSX.Element {
  return (
    <div className="flex flex-col items-center py-20 text-center">
      <p className="font-mono text-sm text-brand-600">404</p>
      <h1 className="mt-2 text-2xl font-bold text-slate-900">ไม่พบหน้าที่คุณต้องการ</h1>
      <p className="mt-2 text-slate-500">ลิงก์อาจไม่ถูกต้อง หรือหน้านี้ถูกย้ายไปแล้ว</p>
      <Link to="/" className="mt-6 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700">
        กลับหน้าแรก
      </Link>
    </div>
  )
}

/** Last-resort boundary for unexpected render errors. */
export function RouteErrorPage(): JSX.Element {
  const error = useRouteError()
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : 'Unknown error'

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center p-6 text-center">
      <h1 className="text-2xl font-bold text-slate-900">เกิดข้อผิดพลาดบางอย่าง</h1>
      <p className="mt-2 max-w-md font-mono text-sm text-rose-600">{message}</p>
      <a href="/" className="mt-6 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white">
        โหลดหน้าแรกใหม่
      </a>
    </div>
  )
}
