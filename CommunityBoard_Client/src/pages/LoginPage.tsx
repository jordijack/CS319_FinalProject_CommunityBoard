import { useState, type FormEvent, type JSX } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { ApiError } from '../api/http'
import { Button } from '../components/ui/Button'
import { FormField } from '../components/ui/FormField'
import { useCurrentUser, useLogin } from '../hooks/useAuth'
import { isValidEmail } from '../lib/validation'
import { AuthCard } from './AuthLayout'

type Errors = Partial<Record<'email' | 'password', string>>

/** /login */
export function LoginPage(): JSX.Element {
  const { user } = useCurrentUser()
  const login = useLogin()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<Errors>({})

  // Already logged in (or just logged in): go back to where the user came from.
  const from = (location.state as { from?: string } | null)?.from ?? '/posts'
  if (user) return <Navigate to={from} replace />

  const submit = (e: FormEvent): void => {
    e.preventDefault()
    const next: Errors = {}
    if (!email.trim()) next.email = 'กรุณากรอกอีเมล'
    else if (!isValidEmail(email.trim())) next.email = 'รูปแบบอีเมลไม่ถูกต้อง'
    if (!password) next.password = 'กรุณากรอกรหัสผ่าน'
    setErrors(next)
    if (Object.keys(next).length === 0) login.mutate({ email: email.trim(), password })
  }

  const serverMessage =
    login.error instanceof ApiError
      ? login.error.status === 401
        ? 'อีเมลหรือรหัสผ่านไม่ถูกต้อง'
        : login.error.message
      : login.error
        ? 'เกิดข้อผิดพลาดที่ไม่คาดคิด'
        : null

  return (
    <AuthCard
      title="เข้าสู่ระบบ"
      subtitle="เข้าสู่ระบบเพื่อโพสต์ ถูกใจ และจัดการโพสต์ของคุณ"
      footer={
        <>
          ยังไม่มีบัญชี?{' '}
          <Link to="/register" state={location.state} className="link link-primary">
            สมัครสมาชิก
          </Link>
        </>
      }
    >
      {serverMessage && (
        <div role="alert" className="alert alert-error alert-soft text-sm">
          {serverMessage}
        </div>
      )}
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <FormField label="อีเมล" htmlFor="email" error={errors.email}>
          <input
            id="email"
            type="email"
            inputMode="email"
            className="input w-full"
            autoComplete="email"
            autoCapitalize="none"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(errors.email)}
            autoFocus
          />
        </FormField>
        <FormField label="รหัสผ่าน" htmlFor="password" error={errors.password}>
          <input
            id="password"
            type="password"
            className="input w-full"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={Boolean(errors.password)}
          />
        </FormField>
        <Button type="submit" loading={login.isPending} className="mt-2 w-full">
          เข้าสู่ระบบ
        </Button>
      </form>
    </AuthCard>
  )
}
