import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import Logo from '../components/storefront/Logo.jsx'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', phone: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      await register(form)
      navigate('/account', { replace: true })
    } catch (registerError) {
      setError(registerError.message)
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
        <h1>ثبت‌نام مشتریان</h1>
        <p className="muted" style={{ fontSize: 13, marginBottom: 22 }}>
          با ثبت‌نام، سفارش‌های خود را در هر زمان پیگیری کنید.
        </p>
        <form className="stack" style={{ gap: 16 }} onSubmit={submit}>
          <label className="field">
            <span className="label">نام و نام خانوادگی</span>
            <input
              className="input"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              placeholder="سارا رضایی"
              autoComplete="name"
            />
          </label>
          <label className="field">
            <span className="label">شماره موبایل</span>
            <input
              className="input"
              dir="ltr"
              value={form.phone}
              onChange={(event) => setForm({ ...form, phone: event.target.value })}
              placeholder="09123456789"
              autoComplete="username"
            />
          </label>
          <label className="field">
            <span className="label">رمز عبور</span>
            <input
              className="input"
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              placeholder="حداقل ۶ کاراکتر"
              autoComplete="new-password"
            />
          </label>
          {error && <p className="error-text">{error}</p>}
          <button type="submit" className="btn btn-gold btn-block" disabled={busy}>
            {busy ? 'در حال ثبت‌نام...' : 'ثبت‌نام'}
          </button>
        </form>
        <p className="auth-switch">
          قبلاً ثبت‌نام کرده‌اید؟ <Link to="/login">ورود</Link>
        </p>
      </div>
    </div>
  )
}
