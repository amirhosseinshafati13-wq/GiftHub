import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogOut, Package, User } from 'lucide-react'
import { api } from '../lib/api.js'
import { formatDate, formatToman, orderStatus } from '../lib/format.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../components/storefront/Toast.jsx'

export default function Account() {
  const { user, logout, refresh } = useAuth()
  const { push } = useToast()
  const navigate = useNavigate()
  const [tab, setTab] = useState('orders')
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (user) {
      setForm({ name: user.name, phone: user.phone, email: user.email ?? '', password: '' })
    }
  }, [user])

  useEffect(() => {
    let active = true
    api
      .get('/me/orders')
      .then((data) => active && setOrders(data.orders ?? []))
      .catch(() => {})
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [])

  const saveProfile = async (event) => {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      await api.patch('/auth/me', form)
      await refresh()
      setForm({ ...form, password: '' })
      push('اطلاعات حساب شما به‌روزرسانی شد.')
    } catch (saveError) {
      setError(saveError.message)
    } finally {
      setBusy(false)
    }
  }

  const signOut = async () => {
    await logout()
    navigate('/')
  }

  if (!user) return null

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">صفحه اصلی</Link>
            <span>/</span>
            <span>حساب کاربری</span>
          </div>
          <h1>سلام {user.name}</h1>
          <p>سفارش‌ها، وضعیت پیگیری و اطلاعات حساب خود را از این بخش مدیریت کنید.</p>
        </div>
      </section>

      <section className="section">
        <div className="container account-layout">
          <aside className="account-nav">
            <button
              type="button"
              className={tab === 'orders' ? 'active' : ''}
              onClick={() => setTab('orders')}
            >
              <Package size={16} /> سفارش‌های من
            </button>
            <button
              type="button"
              className={tab === 'profile' ? 'active' : ''}
              onClick={() => setTab('profile')}
            >
              <User size={16} /> اطلاعات حساب
            </button>
            <button type="button" onClick={signOut}>
              <LogOut size={16} /> خروج از حساب
            </button>
          </aside>

          <div>
            {tab === 'orders' && (
              <div className="stack" style={{ gap: 16 }}>
                <div className="between">
                  <h2 style={{ fontSize: 18 }}>سفارش‌های من</h2>
                  <Link className="btn btn-outline btn-sm" to="/products">
                    سفارش جدید
                  </Link>
                </div>

                {loading ? (
                  <div className="skeleton" style={{ height: 120 }} />
                ) : orders.length === 0 ? (
                  <div className="empty-state">
                    <Package size={28} color="var(--gold)" />
                    <p>هنوز سفارشی ثبت نکرده‌اید.</p>
                    <Link className="btn btn-gold btn-sm" to="/products">
                      مشاهده محصولات
                    </Link>
                  </div>
                ) : (
                  orders.map((order) => {
                    const status = orderStatus(order.status)
                    return (
                      <article key={order.id} className="order-card">
                        <div className="order-card-head">
                          <div>
                            <div className="order-number">{order.order_number}</div>
                            <div className="muted" style={{ fontSize: 12 }}>
                              {formatDate(order.created_at)}
                            </div>
                          </div>
                          <span className={`badge badge-${status.tone}`}>{status.label}</span>
                        </div>
                        <div className="muted" style={{ fontSize: 13 }}>
                          {order.items
                            .map((item) => `${item.name} × ${item.quantity}`)
                            .join('، ')}
                        </div>
                        <div className="between">
                          <span style={{ color: 'var(--gold-soft)', fontWeight: 600, fontSize: 14 }}>
                            {formatToman(order.total_amount)}
                          </span>
                          <Link
                            className="btn btn-dark btn-sm"
                            to={`/account/orders/${order.order_number}`}
                          >
                            مشاهده جزئیات
                          </Link>
                        </div>
                      </article>
                    )
                  })
                )}
              </div>
            )}

            {tab === 'profile' && (
              <form className="panel stack" style={{ gap: 16 }} onSubmit={saveProfile}>
                <h2 style={{ fontSize: 18 }}>اطلاعات حساب</h2>
                <div className="form-grid">
                  <label className="field">
                    <span className="label">نام و نام خانوادگی</span>
                    <input
                      className="input"
                      value={form.name}
                      onChange={(event) => setForm({ ...form, name: event.target.value })}
                    />
                  </label>
                  <label className="field">
                    <span className="label">شماره موبایل</span>
                    <input
                      className="input"
                      dir="ltr"
                      value={form.phone}
                      onChange={(event) => setForm({ ...form, phone: event.target.value })}
                    />
                  </label>
                  <label className="field">
                    <span className="label">ایمیل (اختیاری)</span>
                    <input
                      className="input"
                      dir="ltr"
                      value={form.email}
                      onChange={(event) => setForm({ ...form, email: event.target.value })}
                    />
                  </label>
                  <label className="field">
                    <span className="label">رمز عبور جدید (اختیاری)</span>
                    <input
                      className="input"
                      type="password"
                      value={form.password}
                      onChange={(event) => setForm({ ...form, password: event.target.value })}
                      placeholder="برای تغییر رمز پر کنید"
                    />
                  </label>
                </div>
                {error && <p className="error-text">{error}</p>}
                <div>
                  <button type="submit" className="btn btn-gold" disabled={busy}>
                    {busy ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
