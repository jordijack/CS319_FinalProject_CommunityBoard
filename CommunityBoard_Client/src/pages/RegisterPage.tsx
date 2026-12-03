import { useState, type FormEvent, type JSX } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { ApiError } from '../api/http'
import { Button } from '../components/ui/Button'
import { FormField } from '../components/ui/FormField'
import { useCurrentUser, useRegister } from '../hooks/useAuth'
import { isValidEmail } from '../lib/validation'
import { AuthCard } from './AuthLayout'

interface Values {
  email: string
  displayName: string
  password: string
}
type Errors = Partial<Record<keyof Values, string>>

/** Mirrors the backend Zod rules (auth.schema.ts) so most mistakes are caught before sending. */
function validate(v: Values): Errors {
  const e: Errors = {}
  const email = v.email.trim()
  if (!email) e.email = 'กรุณากรอกอีเมล'
  else if (!isValidEmail(email)) e.email = 'รูปแบบอีเมลไม่ถูกต้อง'
  const displayName = v.displayName.trim()
  if (displayName.length < 2 || displayName.length > 50) e.displayName = 'ชื่อที่แสดงต้องยาว 2–50 ตัวอักษร'
  if (v.password.length < 4) e.password = 'รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร'
  else if (v.password.length > 72) e.password = 'รหัสผ่านยาวได้ไม่เกิน 72 ตัวอักษร'
  return e
}

/** /register */
export function RegisterPage(): JSX.Element {
  const { user } = useCurrentUser()
  const register = useRegister()
  const location = useLocation()
  const [values, setValues] = useState<Values>({ email: '', displayName: '', password: '' })
  const [errors, setErrors] = useState<Errors>({})
  const [showPassword, setShowPassword] = useState(false)

  // Already logged in (or just logged in): go back to where the user came from.
  const from = (location.state as { from?: string } | null)?.from ?? '/posts'
  if (user) return <Navigate to={from} replace />

  const set = (key: keyof Values, value: string): void => {
    setValues((v) => ({ ...v, [key]: value }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const submit = (e: FormEvent): void => {
    e.preventDefault()
    const next = validate(values)
    setErrors(next)
    if (Object.keys(next).length > 0) return
    register.mutate({
      email: values.email.trim(),
      displayName: values.displayName.trim(),
      password: values.password,
    })
  }

  // Server-side errors: 409 = email already registered (show on the field), 400 = per-field details.
  const apiError = register.error instanceof ApiError ? register.error : null
  const serverField: Errors =
    apiError?.status === 409 ? { email: 'อีเมลนี้ถูกใช้สมัครแล้ว' } : ((apiError?.fieldErrors() ?? {}) as Errors)
  const errorFor = (key: keyof Values): string | undefined => errors[key] ?? serverField[key]
  const generalError =
    register.error && apiError?.status !== 409 && apiError?.status !== 400
      ? (apiError?.message ?? 'เกิดข้อผิดพลาดที่ไม่คาดคิด')
      : null

  return (
    <AuthCard
      title="สมัครสมาชิก"
      subtitle="สร้างบัญชีเพื่อเริ่มโพสต์และพูดคุยกับเพื่อนบ้าน"
      footer={
        <>
          มีบัญชีอยู่แล้ว?{' '}
          <Link to="/login" state={location.state} className="link link-primary">
            เข้าสู่ระบบ
          </Link>
        </>
      }
    >
      {generalError && (
        <div role="alert" className="alert alert-error alert-soft text-sm">
          {generalError}
        </div>
      )}
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <FormField label="อีเมล (ใช้เข้าสู่ระบบ)" htmlFor="email" error={errorFor('email')}>
          <input
            id="email"
            type="email"
            inputMode="email"
            className="input w-full"
            autoComplete="email"
            autoCapitalize="none"
            maxLength={254}
            placeholder="เช่น somchai@gmail.com"
            value={values.email}
            onChange={(e) => set('email', e.target.value)}
            aria-invalid={Boolean(errorFor('email'))}
            autoFocus
          />
        </FormField>
        <FormField label="ชื่อที่แสดง" htmlFor="displayName" error={errorFor('displayName')}>
          <input
            id="displayName"
            className="input w-full"
            autoComplete="nickname"
            maxLength={50}
            placeholder="เช่น สมชาย ห้อง 1204"
            value={values.displayName}
            onChange={(e) => set('displayName', e.target.value)}
            aria-invalid={Boolean(errorFor('displayName'))}
          />
        </FormField>
        <FormField label="รหัสผ่าน" htmlFor="password" error={errorFor('password')} hint="อย่างน้อย 4 ตัวอักษร">
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            className="input w-full"
            autoComplete="new-password"
            value={values.password}
            onChange={(e) => set('password', e.target.value)}
            aria-invalid={Boolean(errorFor('password'))}
          />
        </FormField>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            className="checkbox checkbox-sm"
            checked={showPassword}
            onChange={(e) => setShowPassword(e.target.checked)}
          />
          แสดงรหัสผ่าน
        </label>
        <Button type="submit" loading={register.isPending} className="mt-2 w-full">
          สมัครสมาชิก
        </Button>
      </form>
    </AuthCard>
  )
}
