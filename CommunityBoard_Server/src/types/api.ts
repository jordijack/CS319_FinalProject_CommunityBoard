/** Shape of every successful single-resource JSON response. */
export interface ApiSuccess<T> {
  data: T;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiPaginated<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface ValidationIssue {
  path: string;
  message: string;
}

/** Shape of every error JSON response. */
export interface ApiErrorBody {
  error: {
    status: number;
    code: string;
    message: string;
    details?: ValidationIssue[];
  };
}
