import type { JSX, SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const

export const PlusIcon = (p: IconProps): JSX.Element => (
  <svg {...base} {...p}><path d="M12 5v14M5 12h14" /></svg>
)
export const SearchIcon = (p: IconProps): JSX.Element => (
  <svg {...base} {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
)
export const HeartIcon = (p: IconProps): JSX.Element => (
  <svg {...base} {...p}><path d="M12 20s-7-4.4-9.3-8.6C1.2 8.6 2.8 5 6.3 5c2 0 3.2 1.1 3.7 2 .5-.9 1.7-2 3.7-2 3.5 0 5.1 3.6 3.6 6.4C19 15.6 12 20 12 20z" /></svg>
)
export const EditIcon = (p: IconProps): JSX.Element => (
  <svg {...base} {...p}><path d="M4 20h4L19 9l-4-4L4 16v4z" /><path d="m13.5 6.5 4 4" /></svg>
)
export const TrashIcon = (p: IconProps): JSX.Element => (
  <svg {...base} {...p}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>
)
export const ArrowLeftIcon = (p: IconProps): JSX.Element => (
  <svg {...base} {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
)
export const GridIcon = (p: IconProps): JSX.Element => (
  <svg {...base} {...p}><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></svg>
)
export const ListIcon = (p: IconProps): JSX.Element => (
  <svg {...base} {...p}><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" /></svg>
)
export const MenuIcon = (p: IconProps): JSX.Element => (
  <svg {...base} {...p}><path d="M4 7h16M4 12h16M4 17h16" /></svg>
)
export const CloseIcon = (p: IconProps): JSX.Element => (
  <svg {...base} {...p}><path d="M6 6l12 12M18 6 6 18" /></svg>
)
export const AlertIcon = (p: IconProps): JSX.Element => (
  <svg {...base} {...p}><path d="M12 9v4M12 17h.01" /><path d="M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /></svg>
)
export const WifiOffIcon = (p: IconProps): JSX.Element => (
  <svg {...base} {...p}><path d="M2 2l20 20M8.5 16.5a5 5 0 0 1 7 0M5 13a10 10 0 0 1 5.2-2.8M19 13a10 10 0 0 0-2.3-1.6M2 8.8a15 15 0 0 1 4.2-2.6M22 8.8A15 15 0 0 0 11 4.6M12 20h.01" /></svg>
)
export const InboxIcon = (p: IconProps): JSX.Element => (
  <svg {...base} {...p}><path d="M22 12h-6l-2 3h-4l-2-3H2" /><path d="M5.5 5h13l3.5 7v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6l3.5-7z" /></svg>
)
export const BookmarkIcon = (p: IconProps): JSX.Element => (
  <svg {...base} {...p}><path d="M6 4h12v17l-6-4-6 4V4z" /></svg>
)
