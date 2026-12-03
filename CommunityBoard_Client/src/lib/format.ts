import type { PostCategory, PostSort, PostStatus } from '../types/post'

export const STATUS_LABEL: Record<PostStatus, string> = {
  DRAFT: 'ฉบับร่าง',
  PUBLISHED: 'เผยแพร่แล้ว',
  ARCHIVED: 'เก็บถาวร',
}

export const CATEGORY_LABEL: Record<PostCategory, string> = {
  ANNOUNCEMENT: 'ประกาศ',
  EVENT: 'กิจกรรม',
  QUESTION: 'ถาม-ตอบ',
  MARKETPLACE: 'ซื้อ-ขาย',
  LOST_AND_FOUND: 'ของหาย/ได้คืน',
}

export const SORT_LABEL: Record<PostSort, string> = {
  newest: 'ใหม่ล่าสุด',
  oldest: 'เก่าที่สุด',
  popular: 'ยอดนิยม',
  title: 'ชื่อ (ก-ฮ)',
}

const dateFormatter = new Intl.DateTimeFormat('th-TH', { dateStyle: 'medium' })
const dateTimeFormatter = new Intl.DateTimeFormat('th-TH', { dateStyle: 'long', timeStyle: 'short' })
const relativeFormatter = new Intl.RelativeTimeFormat('th-TH', { numeric: 'auto' })

export const formatDate = (iso: string): string => dateFormatter.format(new Date(iso))
export const formatDateTime = (iso: string): string => dateTimeFormatter.format(new Date(iso))

export function formatRelative(iso: string): string {
  const diffSec = (new Date(iso).getTime() - Date.now()) / 1000
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ['year', 31_536_000],
    ['month', 2_592_000],
    ['day', 86_400],
    ['hour', 3_600],
    ['minute', 60],
  ]
  for (const [unit, seconds] of units) {
    if (Math.abs(diffSec) >= seconds) return relativeFormatter.format(Math.round(diffSec / seconds), unit)
  }
  return 'เมื่อสักครู่'
}
