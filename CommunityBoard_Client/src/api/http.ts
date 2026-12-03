import { useAuthStore } from '../store/useAuthStore'
import type { ApiErrorBody, ValidationIssue } from '../types/api'

const BASE_URL: string = import.meta.env.VITE_API_URL ?? '/api'

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly details: ValidationIssue[]

  constructor(status: number, code: string, message: string, details: ValidationIssue[] = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }

  get isNetworkError(): boolean {
    return this.status === 0 || this.status === 502 || this.status === 503 || this.status === 504
  }

  get isNotFound(): boolean {
    return this.status === 404
  }

  /** "body.title" -> { title: "..." } for showing errors next to form fields. */
  fieldErrors(): Record<string, string> {
    const out: Record<string, string> = {}
    for (const issue of this.details) {
      const field = issue.path.split('.').slice(1).join('.') || issue.path
      out[field] ??= issue.message
    }
    return out
  }
}

function isApiErrorBody(value: unknown): value is ApiErrorBody {
  if (typeof value !== 'object' || value === null || !('error' in value)) return false
  const error = (value as { error: unknown }).error
  return typeof error === 'object' && error !== null && 'message' in error && 'status' in error
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  body?: unknown
  signal?: AbortSignal
}

/**
 * Thin typed fetch wrapper. Throws `ApiError` for every non-2xx / network failure,
 * which TanStack Query surfaces as `isError` + `error`.
 */
export async function http<T>(path: string, { method = 'GET', body, signal }: RequestOptions = {}): Promise<T> {
  const { token } = useAuthStore.getState()

  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers['Authorization'] = `Bearer ${token}`

  let res: Response
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new ApiError(0, 'NETWORK_ERROR', 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาตรวจสอบการเชื่อมต่อแล้วลองใหม่')
  }

  if (res.status === 204) return undefined as T

  const payload: unknown = await res.json().catch(() => null)

  if (!res.ok) {
    // Our token was rejected (expired / revoked): drop the stale session so the UI shows "logged out".
    if (res.status === 401 && token && useAuthStore.getState().token === token) {
      useAuthStore.getState().logout()
    }
    if (isApiErrorBody(payload)) {
      const { status, code, message, details } = payload.error
      throw new ApiError(status, code, message, details)
    }
    const message = res.status >= 500 ? 'เซิร์ฟเวอร์ไม่พร้อมให้บริการในขณะนี้' : res.statusText || 'Request failed'
    throw new ApiError(res.status, 'HTTP_ERROR', message)
  }

  return payload as T
}
