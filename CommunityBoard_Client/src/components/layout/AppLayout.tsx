import { useEffect, type JSX } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { useIsFetching } from '@tanstack/react-query'
import { useRequireLogin } from '../../hooks/useAuth'
import { useBookmarkIds } from '../../hooks/useBookmarks'
import { useUiStore } from '../../store/useUiStore'
import { PostFormModal } from '../posts/PostFormModal'
import { Button } from '../ui/Button'
import { CloseIcon, MenuIcon, PlusIcon } from '../ui/Icons'
import { Toaster } from '../ui/Toaster'
import { UserMenu } from './UserMenu'

const NAV = [
  { to: '/', label: 'หน้าแรก', end: true },
  { to: '/posts', label: 'กระดานโพสต์', end: false },
  // Visible to everyone: guests see a "please log in" message on the page itself.
  { to: '/bookmarks', label: 'บันทึกไว้', end: false },
  { to: '/admin', label: 'จัดการระบบ', end: false },
] as const

const navClass = ({ isActive }: { isActive: boolean }): string =>
  `inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors ${isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`

function NavItems(): JSX.Element {
  const bookmarkCount = useBookmarkIds().length
  return (
    <>
      {NAV.map((n) => (
        <NavLink key={n.to} to={n.to} end={n.end} className={navClass}>
          {n.label}
          {n.to === '/bookmarks' && bookmarkCount > 0 && (
            <span className="badge badge-primary badge-sm tabular-nums">{bookmarkCount}</span>
          )}
        </NavLink>
      ))}
    </>
  )
}

export function AppLayout(): JSX.Element {
  const openCreateModal = useUiStore((s) => s.openCreateModal)
  const requireLogin = useRequireLogin()
  const mobileNavOpen = useUiStore((s) => s.mobileNavOpen)
  const setMobileNavOpen = useUiStore((s) => s.setMobileNavOpen)
  const isFetching = useIsFetching()
  const location = useLocation()

  // Close the mobile menu on navigation.
  useEffect(() => setMobileNavOpen(false), [location.pathname, setMobileNavOpen])

  return (
    <div className="flex min-h-dvh flex-col">
      {/* Global background-fetch indicator */}
      <div
        className={`fixed inset-x-0 top-0 z-50 h-0.5 bg-brand-500 transition-opacity duration-300 ${isFetching ? 'animate-pulse opacity-100' : 'opacity-0'}`}
      />

      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2 font-bold text-slate-900">
            <span className="flex size-8 items-center justify-center rounded-lg bg-brand-600 text-sm text-white">CB</span>
            <span className="hidden sm:inline">CommunityBoard</span>
          </Link>

          {/* Full menu from 1024px; phones and tablets use the hamburger menu (it would wrap at 768px) */}
          <nav className="hidden items-center gap-1 lg:flex">
            <NavItems />
          </nav>

          <div className="ml-auto flex items-center gap-3">
            <Button size="sm" onClick={() => requireLogin() && openCreateModal()}>
              <PlusIcon className="size-4" />
              <span className="hidden sm:inline">โพสต์ใหม่</span>
            </Button>
            <div className="hidden lg:block">
              <UserMenu />
            </div>
            <button
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
              aria-label="เปิด/ปิดเมนู"
              aria-expanded={mobileNavOpen}
            >
              {mobileNavOpen ? <CloseIcon className="size-5" /> : <MenuIcon className="size-5" />}
            </button>
          </div>
        </div>

        {/* Phone / tablet menu */}
        {mobileNavOpen && (
          <div className="border-t border-slate-100 px-4 py-3 lg:hidden">
            <nav className="flex flex-col gap-1">
              <NavItems />
            </nav>
            <div className="mt-3 border-t border-slate-100 pt-3">
              <UserMenu compact />
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white py-5 text-center text-xs text-slate-400">
        CommunityBoard · React + TanStack Query + Zustand · Express + Prisma + PostgreSQL
      </footer>

      <PostFormModal />
      <Toaster />
    </div>
  )
}
