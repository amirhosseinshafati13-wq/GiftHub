import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Banknote,
  CheckCircle2,
  Clock,
  Inbox,
  Layers,
  Package,
  ShoppingBag,
  Users,
} from 'lucide-react'
import { api } from '../../lib/api.js'
import { formatPrice, formatToman, orderStatus, toPersianDigits } from '../../lib/format.js'

const monthFormatter = new Intl.DateTimeFormat('fa-IR', { month: 'short' })

function monthLabel(month) {
  if (!month) return ''
  const date = new Date(`${month}-15T12:00:00Z`)
  if (Number.isNaN(date.getTime())) return month
  return monthFormatter.format(date)
}

const STAT_CARDS = [
  { key: 'products', label: 'محصولات', icon: Package },
  { key: 'categories', label: 'دسته‌بندی‌ها', icon: Layers },
  { key: 'orders', label: 'کل سفارش‌ها', icon: ShoppingBag },
  { key: 'new_orders', label: 'سفارش‌های جدید', icon: Inbox },
  { key: 'pending_orders', label: 'در انتظار پردازش', icon: Clock },
  { key: 'completed_orders', label: 'سفارش‌های تکمیل‌شده', icon: CheckCircle2 },
  { key: 'customers', label: 'مشتریان', icon: Users },
  { key: 'revenue', label: 'درآمد کل (تومان)', icon: Banknote },
]

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    api
      .get('/admin/stats')
      .then((data) => active && setStats(data))
      .catch((err) => active && setError(err.message))
    return () => {
      active = false
    }
  }, [])

  if (error) {
    return <p className="error-text">{error}</p>
  }

  if (!stats) {
    return (
      <div style={{ display: 'grid', gap: 18 }}>
        <div className="stat-grid">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="skeleton" style={{ height: 108 }} />
          ))}
        </div>
        <div className="admin-columns">
          <div className="skeleton" style={{ height: 260 }} />
          <div className="skeleton" style={{ height: 260 }} />
        </div>
      </div>
    )
  }

  const counters = stats.counters ?? {}
  const monthly = stats.monthly ?? []
  const byStatus = stats.byStatus ?? []
  const topProducts = stats.topProducts ?? []
  const recentOrders = stats.recentOrders ?? []
  const maxMonthly = Math.max(1, ...monthly.map((item) => Number(item.count) || 0))
  const statusTotal = byStatus.reduce((sum, item) => sum + (Number(item.count) || 0), 0)

  return (
    <div style={{ display: 'grid', gap: 4 }}>
      <div className="stat-grid">
        {STAT_CARDS.map(({ key, label, icon: Icon }) => (
          <div className="stat-card" key={key}>
            <div className="stat-card-head">
              <div className="stat-icon">
                <Icon size={17} />
              </div>
            </div>
            <div className="stat-value">
              {key === 'revenue' ? formatPrice(counters[key]) : toPersianDigits(counters[key] ?? 0)}
            </div>
            <div className="stat-label">{label}</div>
          </div>
        ))}
      </div>

      <div className="admin-columns">
        <section className="admin-panel">
          <div className="admin-panel-head">
            <h2>سفارش‌های ۶ ماه اخیر</h2>
          </div>
          {monthly.length === 0 ? (
            <p className="muted" style={{ fontSize: 14 }}>
              هنوز سفارشی ثبت نشده است.
            </p>
          ) : (
            <div className="chart-bars">
              {monthly.map((item) => (
                <div className="chart-col" key={item.month}>
                  <div
                    className="chart-bar"
                    data-value={toPersianDigits(item.count)}
                    style={{ height: `${Math.max(4, ((Number(item.count) || 0) / maxMonthly) * 100)}%` }}
                  />
                  <span className="chart-label">{monthLabel(item.month)}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="admin-panel">
          <div className="admin-panel-head">
            <h2>وضعیت سفارش‌ها</h2>
          </div>
          {statusTotal === 0 ? (
            <p className="muted" style={{ fontSize: 14 }}>
              هنوز سفارشی ثبت نشده است.
            </p>
          ) : (
            <div className="legend">
              {byStatus.map((item) => {
                const meta = orderStatus(item.status)
                const count = Number(item.count) || 0
                return (
                  <div className="legend-row" key={item.status}>
                    <span>{meta.label}</span>
                    <span className="muted">{toPersianDigits(count)}</span>
                    <div className="legend-bar">
                      <span style={{ width: `${(count / statusTotal) * 100}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </div>

      <div className="admin-columns">
        <section className="admin-panel">
          <div className="admin-panel-head">
            <h2>پرفروش‌ترین محصولات</h2>
          </div>
          {topProducts.length === 0 ? (
            <p className="muted" style={{ fontSize: 14 }}>
              هنوز فروشی ثبت نشده است.
            </p>
          ) : (
            <div className="table-wrap" style={{ border: 'none' }}>
              <table>
                <thead>
                  <tr>
                    <th>محصول</th>
                    <th>تعداد فروش</th>
                    <th>مبلغ کل</th>
                  </tr>
                </thead>
                <tbody>
                  {topProducts.map((item) => (
                    <tr key={item.name}>
                      <td>{item.name}</td>
                      <td>{toPersianDigits(item.quantity)}</td>
                      <td>{formatToman(item.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="admin-panel">
          <div className="admin-panel-head">
            <h2>آخرین سفارش‌ها</h2>
            <Link to="/admin/orders" className="btn btn-outline btn-sm">
              همه سفارش‌ها
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="muted" style={{ fontSize: 14 }}>
              هنوز سفارشی ثبت نشده است.
            </p>
          ) : (
            <div className="table-wrap" style={{ border: 'none' }}>
              <table>
                <thead>
                  <tr>
                    <th>شماره سفارش</th>
                    <th>مشتری</th>
                    <th>مبلغ</th>
                    <th>وضعیت</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => {
                    const meta = orderStatus(order.status)
                    return (
                      <tr key={order.id}>
                        <td dir="ltr">{order.order_number}</td>
                        <td>{order.customer_name}</td>
                        <td>{formatToman(order.total_amount)}</td>
                        <td>
                          <span className={`badge badge-${meta.tone}`}>{meta.label}</span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
