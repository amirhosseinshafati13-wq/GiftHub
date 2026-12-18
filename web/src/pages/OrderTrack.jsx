import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Check, ChevronRight, Phone } from 'lucide-react'
import { api } from '../lib/api.js'
import { ORDER_STATUSES, formatDateTime, formatToman, orderStatus } from '../lib/format.js'
import { useSettings } from '../context/SettingsContext.jsx'

const FLOW = ['new', 'reviewing', 'confirmed', 'preparing', 'completed']

export default function OrderTrack() {
  const { orderNumber } = useParams()
  const { settings } = useSettings()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    api
      .get(`/me/orders/${orderNumber}`)
      .then((data) => active && setOrder(data.order))
      .catch((requestError) => active && setError(requestError.message))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [orderNumber])

  if (loading) {
    return (
      <section className="section" style={{ paddingTop: 140 }}>
        <div className="container">
          <div className="skeleton" style={{ height: 200 }} />
        </div>
      </section>
    )
  }

  if (error || !order) {
    return (
      <section className="section" style={{ paddingTop: 160 }}>
        <div className="container">
          <div className="empty-state">
            <p>{error || 'سفارش مورد نظر یافت نشد.'}</p>
            <Link className="btn btn-gold btn-sm" to="/account">
              بازگشت به حساب کاربری
            </Link>
          </div>
        </div>
      </section>
    )
  }

  const status = orderStatus(order.status)
  const currentIndex = FLOW.indexOf(order.status)
  const cancelled = order.status === 'cancelled'

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">صفحه اصلی</Link>
            <span>/</span>
            <Link to="/account">حساب کاربری</Link>
            <span>/</span>
            <span>{order.order_number}</span>
          </div>
          <div className="between" style={{ flexWrap: 'wrap', gap: 12 }}>
            <h1>سفارش {order.order_number}</h1>
            <span className={`badge badge-${status.tone}`}>{status.label}</span>
          </div>
          <p>تاریخ ثبت: {formatDateTime(order.created_at)}</p>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ display: 'grid', gap: 20, gridTemplateColumns: 'minmax(0,1.4fr) minmax(0,1fr)' }}>
          <div className="panel stack" style={{ gap: 16 }}>
            <h2 style={{ fontSize: 16 }}>وضعیت سفارش</h2>
            {cancelled ? (
              <p className="error-text">این سفارش توسط مدیر مجموعه لغو شده است.</p>
            ) : (
              <div className="timeline">
                {FLOW.map((step, index) => {
                  const meta = ORDER_STATUSES.find((item) => item.value === step)
                  const done = index <= currentIndex
                  return (
                    <div key={step} className={`timeline-step${done ? ' done' : ''}`}>
                      <span className="timeline-dot">{done ? <Check size={12} /> : index + 1}</span>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: done ? 600 : 400 }}>{meta.label}</div>
                        <div className="muted" style={{ fontSize: 12 }}>
                          {done
                            ? index === currentIndex
                              ? 'وضعیت فعلی سفارش شما'
                              : 'انجام شد'
                            : 'در انتظار'}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
            {order.notes && (
              <div>
                <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>
                  توضیحات شما
                </div>
                <p style={{ fontSize: 13.5, lineHeight: 2 }}>{order.notes}</p>
              </div>
            )}
          </div>

          <div className="panel stack" style={{ gap: 14 }}>
            <h2 style={{ fontSize: 16 }}>جزئیات سفارش</h2>
            <div className="detail-list">
              <div>
                <span>نام مشتری</span>
                <span>{order.customer_name}</span>
              </div>
              <div>
                <span>شماره تماس</span>
                <span dir="ltr">{order.phone}</span>
              </div>
              <div>
                <span>شهر</span>
                <span>{order.city || '—'}</span>
              </div>
              <div>
                <span>مبلغ برآوردی</span>
                <span style={{ color: 'var(--gold-soft)', fontWeight: 600 }}>
                  {formatToman(order.total_amount)}
                </span>
              </div>
            </div>

            <div>
              <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>
                اقلام سفارش
              </div>
              {order.items.map((item) => (
                <div key={item.id} className="order-item-row">
                  <div>
                    <div style={{ fontWeight: 600 }}>{item.name}</div>
                    <div className="muted" style={{ fontSize: 11 }}>
                      کد {item.code}
                    </div>
                  </div>
                  <div className="muted">{item.quantity} واحد</div>
                  <div>{formatToman(item.unit_price * item.quantity)}</div>
                </div>
              ))}
            </div>

            <a className="btn btn-outline btn-block" href={`tel:${settings.contact.phone}`}>
              <Phone size={15} /> تماس با پشتیبانی
            </a>
            <Link className="btn btn-ghost btn-block" to="/account">
              <ChevronRight size={15} /> بازگشت به سفارش‌ها
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
