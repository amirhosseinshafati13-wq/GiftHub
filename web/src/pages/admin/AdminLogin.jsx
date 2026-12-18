import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogIn } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'

export default function AdminLogin() {
  const { login, logout } = useAuth()
  const navigate = useNavigate()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const next = {}
    if (!identifier.trim()) next.identifier = 'ایمیل یا شماره موبایل را وارد کنید.'
    if (!password) next.password = 'رمز عبور را وارد کنید.'
    setErrors(next)
    if (next.identifier || next.password) return

    setSubmitting(true)
    setErrors({})
    try {
      const user = await login(identifier.trim(), password)
      if (user?.role !== 'admin') {
        await logout().catch(() => {})
        setErrors({ form: 'این حساب دسترسی مدیریت ندارد.' })
      } else {
        navigate('/admin')
      }
    } catch (err) {
      setErrors({ form: err.message || 'ورود با خطا مواجه شد.' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="admin-login">
      <div className="admin-login-art">
        <img src="/images/marble-black.jpg" alt="سنگ مرمر مشکی" />
        <div className="admin-login-art-text">
          <span className="eyebrow">پنل مدیریت</span>
          <h2>امیران استون</h2>
          <p>مدیریت محصولات، سفارش‌ها و محتوای وب‌سایت سنگ امیران</p>
        </div>
      </div>
      <div className="admin-login-form">
        <form className="admin-login-card" onSubmit={handleSubmit} noValidate>
          <span className="eyebrow">ورود مدیران</span>
          <h1>ورود به پنل مدیریت</h1>
          <p className="muted" style={{ fontSize: 14 }}>
            برای ادامه، اطلاعات حساب مدیریت خود را وارد کنید.
          </p>
          {errors.form && <p className="error-text">{errors.form}</p>}
          <div className="field">
            <label className="label" htmlFor="admin-identifier">
              ایمیل یا شماره موبایل
            </label>
            <input
              id="admin-identifier"
              className="input"
              type="text"
              dir="ltr"
              autoComplete="username"
              placeholder="۰۹۱۲۳۴۵۶۷۸۹"
              value={identifier}
              onChange={(event) => setIdentifier(event.target.value)}
            />
            {errors.identifier && <p className="error-text">{errors.identifier}</p>}
          </div>
          <div className="field">
            <label className="label" htmlFor="admin-password">
              رمز عبور
            </label>
            <input
              id="admin-password"
              className="input"
              type="password"
              dir="ltr"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            {errors.password && <p className="error-text">{errors.password}</p>}
          </div>
          <button className="btn btn-gold btn-block" type="submit" disabled={submitting}>
            {submitting ? (
              <>
                <span className="spinner" />
                در حال ورود…
              </>
            ) : (
              <>
                <LogIn size={16} />
                ورود به پنل
              </>
            )}
          </button>
          <Link to="/" className="muted" style={{ fontSize: 13, textAlign: 'center' }}>
            بازگشت به فروشگاه
          </Link>
        </form>
      </div>
    </div>
  )
}
