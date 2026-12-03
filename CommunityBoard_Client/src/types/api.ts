export interface ApiSuccess<T> {
  data: T
}

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface ApiPaginated<T> {
  data: T[]
  meta: PaginationMeta
}

export interface ValidationIssue {
  /** e.g. "body.title" */
  path: string
  message: string
}

export interface ApiErrorBody {
  error: {
    status: number
    code: string
    message: string
    details?: ValidationIssue[]
  }
}
