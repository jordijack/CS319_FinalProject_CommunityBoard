import type { JSX } from 'react'
import { Link, useLocation } from 'react-router'
import { useCurrentUser, useLogout } from '../../hooks/useAuth'

function Avatar({ name }: { name: string }): JSX.Element {
  return (
    <span className="avatar avatar-placeholder">
      <span className="w-8 rounded-full bg-primary text-sm text-primary-content">
        <span>{name.trim().charAt(0).toUpperCase()}</span>
      </span>
    </span>
  )
}

/** Header account area: login/register links when logged out, a DaisyUI dropdown when logged in. */
export function UserMenu({ compact = false }: { compact?: boolean }): JSX.Element {
  const { user, isLoading } = useCurrentUser()
  const logout = useLogout()
  const location = useLocation()
  const from = { from: location.pathname }

  if (isLoading) return <span className="skeleton h-8 w-24 rounded-full" aria-label="กำลังโหลดบัญชี" />

  if (!user) {
    return (
      <div className={`flex gap-2 ${compact ? 'w-full' : ''}`}>
        <Link to="/login" state={from} className={`btn btn-ghost btn-sm ${compact ? 'flex-1' : ''}`}>
          เข้าสู่ระบบ
        </Link>
        <Link to="/register" state={from} className={`btn btn-outline btn-primary btn-sm ${compact ? 'flex-1' : ''}`}>
          สมัครสมาชิก
        </Link>
      </div>
    )
  }

  if (compact) {
    return (
      <div className="flex w-full items-center gap-3">
        <Avatar name={user.displayName} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-slate-800">{user.displayName}</p>
          <p className="truncate text-xs text-slate-500">{user.email}</p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={logout}>
          ออกจากระบบ
        </button>
      </div>
    )
  }

  return (
    <div className="dropdown dropdown-end">
      <div tabIndex={0} role="button" className="btn btn-ghost btn-sm gap-2 px-1.5" aria-label="เมนูบัญชีผู้ใช้">
        <Avatar name={user.displayName} />
        <span className="hidden max-w-32 truncate text-sm font-medium lg:inline">{user.displayName}</span>
      </div>
      <div tabIndex={0} className="dropdown-content z-40 mt-2 w-60 rounded-box border border-base-300 bg-base-100 p-2 shadow-lg">
        <div className="flex items-center gap-3 px-2 py-2">
          <Avatar name={user.displayName} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-800">{user.displayName}</p>
            <p className="truncate text-xs text-slate-500">{user.email}</p>
          </div>
        </div>
        <ul className="menu w-full p-0">
          <li>
            <Link to="/bookmarks">โพสต์ที่บันทึกไว้</Link>
          </li>
          <li>
            <Link to="/admin">จัดการระบบ</Link>
          </li>
          <li>
            <button onClick={logout} className="text-error">
              ออกจากระบบ
            </button>
          </li>
        </ul>
      </div>
    </div>
  )
}
