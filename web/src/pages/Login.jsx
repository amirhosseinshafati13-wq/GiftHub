import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Lock, Phone } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import Logo from '../components/storefront/Logo.jsx'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ identifier: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      const user = await login(form.identifier.trim(), form.password)
      const from = location.state?.from
      navigate(user.role === 'admin' ? '/admin' : from || '/account', { replace: true })
    } catch (loginError) {
      setError(loginError.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 18 }}>
          <Link to="/">
            <Logo />
          </Link>
        </div>
        <h1>ورود به حساب کاربری</h1>
        <p className="muted" style={{ fontSize: 13, marginBottom: 22 }}>
          برای پیگیری سفارش‌ها و مشاهده سابقه خرید وارد شوید.
        </p>
        <form className="stack" style={{ gap: 16 }} onSubmit={submit}>
          <label className="field">
            <span className="label">شماره موبایل</span>
            <div style={{ position: 'relative' }}>
              <Phone
                size={16}
                color="var(--gold)"
                style={{ position: 'absolute', insetInlineStart: 14, top: 15 }}
              />
              <input
                className="input"
                style={{ paddingInlineStart: 40 }}
                dir="ltr"
                value={form.identifier}
                onChange={(event) => setForm({ ...form, identifier: event.target.value })}
                placeholder="09123456789"
                autoComplete="username"
              />
            </div>
          </label>
          <label className="field">
            <span className="label">رمز عبور</span>
            <div style={{ position: 'relative' }}>
              <Lock
                size={16}
                color="var(--gold)"
                style={{ position: 'absolute', insetInlineStart: 14, top: 15 }}
              />
              <input
                className="input"
                style={{ paddingInlineStart: 40 }}
                type="password"
                value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })}
                placeholder="••••••"
                autoComplete="current-password"
              />
            </div>
          </label>
          {error && <p className="error-text">{error}</p>}
          <button type="submit" className="btn btn-gold btn-block" disabled={busy}>
            {busy ? 'در حال ورود...' : 'ورود'}
          </button>
        </form>
        <p className="auth-switch">
          حساب کاربری ندارید؟ <Link to="/register">ثبت‌نام کنید</Link>
        </p>
      </div>
    </div>
  )
}
