import { useState, type FormEvent, type JSX } from 'react'
import { ApiError } from '../../api/http'
import { CATEGORY_LABEL, STATUS_LABEL } from '../../lib/format'
import { POST_CATEGORIES, POST_STATUSES, type Post, type PostCategory, type PostStatus } from '../../types/post'
import { Button } from '../ui/Button'
import { FormField as Field } from '../ui/FormField'

export interface PostFormValues {
  title: string
  content: string
  category: PostCategory
  status: PostStatus
}

type FieldErrors = Partial<Record<keyof PostFormValues, string>>

/** Mirrors the backend Zod rules so most mistakes are caught before the request is sent. */
function validateValues(v: PostFormValues): FieldErrors {
  const errors: FieldErrors = {}
  const title = v.title.trim()
  const content = v.content.trim()
  if (title.length < 3) errors.title = 'หัวข้อต้องมีอย่างน้อย 3 ตัวอักษร'
  else if (title.length > 120) errors.title = 'หัวข้อยาวได้ไม่เกิน 120 ตัวอักษร'
  if (content.length < 10) errors.content = 'เนื้อหาต้องมีอย่างน้อย 10 ตัวอักษร'
  else if (content.length > 5000) errors.content = 'เนื้อหายาวได้ไม่เกิน 5000 ตัวอักษร'
  return errors
}

interface PostFormProps {
  mode: 'create' | 'edit'
  initial?: Post
  submitting: boolean
  serverError: unknown
  onSubmit: (values: PostFormValues) => void
  onCancel: () => void
}

// DaisyUI form controls; aria-invalid turns the border red.
const invalid = 'aria-[invalid=true]:border-error'

export function PostForm({ mode, initial, submitting, serverError, onSubmit, onCancel }: PostFormProps): JSX.Element {
  const [values, setValues] = useState<PostFormValues>({
    title: initial?.title ?? '',
    content: initial?.content ?? '',
    category: initial?.category ?? 'ANNOUNCEMENT',
    status: initial?.status ?? 'DRAFT',
  })
  const [clientErrors, setClientErrors] = useState<FieldErrors>({})

  // Field-level errors returned by the API's validation middleware (HTTP 400).
  const serverErrors: Record<string, string> = serverError instanceof ApiError ? serverError.fieldErrors() : {}
  const errorFor = (field: keyof PostFormValues): string | undefined => clientErrors[field] ?? serverErrors[field]

  const set = <K extends keyof PostFormValues>(key: K, value: PostFormValues[K]): void => {
    setValues((v) => ({ ...v, [key]: value }))
    if (clientErrors[key]) setClientErrors((e) => ({ ...e, [key]: undefined }))
  }

  const handleSubmit = (e: FormEvent): void => {
    e.preventDefault()
    const errors = validateValues(values)
    setClientErrors(errors)
    if (Object.keys(errors).length === 0) onSubmit(values)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <Field label="หัวข้อ" htmlFor="title" error={errorFor('title')}>
        <input
          id="title"
          className={`input w-full ${invalid}`}
          value={values.title}
          maxLength={120}
          onChange={(e) => set('title', e.target.value)}
          aria-invalid={Boolean(errorFor('title'))}
          placeholder="เช่น ประกาศปิดปรับปรุงลิฟต์"
          autoFocus
        />
      </Field>

      <div className={`grid gap-4 ${mode === 'create' ? 'sm:grid-cols-2' : ''}`}>
        <Field label="หมวดหมู่" htmlFor="category" error={errorFor('category')}>
          <select
            id="category"
            className="select w-full"
            value={values.category}
            onChange={(e) => set('category', e.target.value as PostCategory)}
          >
            {POST_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABEL[c]}
              </option>
            ))}
          </select>
        </Field>
        {mode === 'create' && (
          <Field label="สถานะเริ่มต้น" htmlFor="status" error={errorFor('status')}>
            <select
              id="status"
              className="select w-full"
              value={values.status}
              onChange={(e) => set('status', e.target.value as PostStatus)}
            >
              {POST_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABEL[s]}
                </option>
              ))}
            </select>
          </Field>
        )}
      </div>

      <Field label="เนื้อหา" htmlFor="content" error={errorFor('content')} hint={`${values.content.trim().length}/5000`}>
        <textarea
          id="content"
          rows={7}
          className={`textarea w-full resize-y ${invalid}`}
          value={values.content}
          maxLength={5000}
          onChange={(e) => set('content', e.target.value)}
          aria-invalid={Boolean(errorFor('content'))}
          placeholder="รายละเอียดของโพสต์..."
        />
      </Field>

      <div className="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onCancel} disabled={submitting}>
          ยกเลิก
        </Button>
        <Button type="submit" loading={submitting}>
          {mode === 'create' ? 'สร้างโพสต์' : 'บันทึกการแก้ไข'}
        </Button>
      </div>
    </form>
  )
}
