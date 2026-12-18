import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Minus, Plus, X } from 'lucide-react'
import { api } from '../../lib/api.js'
import { formatToman, toPersianDigits } from '../../lib/format.js'
import { useAuth } from '../../context/AuthContext.jsx'

const MOBILE = /^09\d{9}$/

function latinDigits(value) {
  return String(value ?? '')
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/\s+/g, '')
}

/**
 * Order request form. `lines` is an array of
 * { productId, name, code, price, quantity } — one line for a single product,
 * several when the customer checks out the cart.
 */
export default function OrderModal({ open, onClose, lines = [], title = 'ثبت سفارش', onSuccess }) {
  const { user } = useAuth()
  const [form, setForm] = useState({ name: '', phone: '', city: '', notes: '' })
  const [items, setItems] = useState(lines)
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  useEffect(() => {
    if (!open) return
    setForm({
      name: user?.name ?? '',
      phone: user?.phone ?? '',
      city: '',
      notes: '',
    })
    setItems(lines)
    setStatus('idle')
    setError('')
    setResult(null)
    document.body.classList.add('is-locked')
    return () => document.body.classList.remove('is-locked')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const total = useMemo(
    () => items.reduce((sum, item) => sum + Number(item.price || 0) * item.quantity, 0),
    [items],
  )

  if (!open) return null

  const changeQuantity = (productId, delta) => {
    setItems((current) =>
      current.map((item) =>
        item.productId === productId
          ? { ...item, quantity: Math.max(1, Math.min(500, item.quantity + delta)) }
          : item,
      ),
    )
  }

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    const phone = latinDigits(form.phone)
    if (form.name.trim().length < 3) return setError('نام و نام خانوادگی را کامل وارد کنید.')
    if (!MOBILE.test(phone)) return setError('شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد.')
    if (!form.city.trim()) return setError('شهر را وارد کنید.')

    setStatus('sending')
    try {
      const data = await api.post('/orders', {
        customerName: form.name.trim(),
        phone,
        city: form.city.trim(),
        notes: form.notes.trim(),
        items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
      })
      setResult(data.order)
      setStatus('done')
      onSuccess?.(data.order)
    } catch (submitError) {
      setError(submitError.message)
      setStatus('idle')
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-head">
          <div>
            <h3>{status === 'done' ? 'سفارش شما ثبت شد' : title}</h3>
            <p className="muted" style={{ fontSize: 13, marginTop: 4 }}>
              {status === 'done'
                ? 'کارشناسان امیران استون برای تأیید نهایی با شما تماس می‌گیرند.'
                : 'اطلاعات زیر را تکمیل کنید؛ نیازی به پرداخت آنلاین نیست.'}
            </p>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="بستن">
            <X size={16} />
          </button>
        </div>

        {status === 'done' && result ? (
          <div className="stack" style={{ gap: 18 }}>
            <div
              className="panel"
              style={{ display: 'grid', gap: 10, justifyItems: 'center', textAlign: 'center' }}
            >
              <CheckCircle2 size={44} color="var(--gold)" />
              <strong style={{ fontSize: 18 }}>شماره سفارش: {result.orderNumber}</strong>
              <span className="muted" style={{ fontSize: 13 }}>
                مبلغ برآوردی: {formatToman(result.totalAmount)}
              </span>
              <span className="muted" style={{ fontSize: 13 }}>
                وضعیت فعلی: سفارش جدید — پس از بررسی به «در حال بررسی» تغییر می‌کند.
              </span>
            </div>
            <div className="row" style={{ justifyContent: 'center', gap: 10 }}>
              <Link className="btn btn-gold" to="/account">
                پیگیری در حساب کاربری
              </Link>
              <button type="button" className="btn btn-outline" onClick={onClose}>
                بستن
              </button>
            </div>
          </div>
        ) : (
          <form className="stack" style={{ gap: 18 }} onSubmit={submit}>
            <div className="stack" style={{ gap: 10 }}>
              {items.map((item) => (
                <div key={item.productId} className="row" style={{ justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{item.name}</div>
                    <div className="muted" style={{ fontSize: 12 }}>
                      کد {item.code} — {formatToman(item.price)} / {item.priceUnit || 'متر مربع'}
                    </div>
                  </div>
                  <div className="qty">
                    <button
                      type="button"
                      onClick={() => changeQuantity(item.productId, -1)}
                      aria-label="کاهش"
                    >
                      <Minus size={13} />
                    </button>
                    <span>{toPersianDigits(item.quantity)}</span>
                    <button
                      type="button"
                      onClick={() => changeQuantity(item.productId, 1)}
                      aria-label="افزایش"
                    >
                      <Plus size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="form-grid">
              <label className="field">
                <span className="label">
                  نام و نام خانوادگی <span className="req">*</span>
                </span>
                <input
                  className="input"
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  placeholder="مثلاً سارا رضایی"
                />
              </label>
              <label className="field">
                <span className="label">
                  شماره موبایل <span className="req">*</span>
                </span>
                <input
                  className="input"
                  value={form.phone}
                  onChange={(event) => setForm({ ...form, phone: event.target.value })}
                  placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                  inputMode="tel"
                  dir="ltr"
                />
              </label>
              <label className="field">
                <span className="label">
                  شهر <span className="req">*</span>
                </span>
                <input
                  className="input"
                  value={form.city}
                  onChange={(event) => setForm({ ...form, city: event.target.value })}
                  placeholder="تهران"
                />
              </label>
              <label className="field span-2">
                <span className="label">توضیحات اضافی</span>
                <textarea
                  className="textarea"
                  value={form.notes}
                  onChange={(event) => setForm({ ...form, notes: event.target.value })}
                  placeholder="ابعاد موردنیاز، زمان تحویل یا هر توضیح دیگری..."
                />
              </label>
            </div>

            {error && <p className="error-text">{error}</p>}

            <div className="between" style={{ borderTop: '1px solid var(--line-soft)', paddingTop: 16 }}>
              <div>
                <div className="muted" style={{ fontSize: 12 }}>
                  مبلغ برآوردی
                </div>
                <strong style={{ color: 'var(--gold-soft)' }}>{formatToman(total)}</strong>
              </div>
              <button type="submit" className="btn btn-gold" disabled={status === 'sending'}>
                {status === 'sending' ? 'در حال ثبت...' : 'ثبت سفارش'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
