import { useEffect, useState } from 'react'
import { Users } from 'lucide-react'
import { api } from '../../lib/api.js'
import { formatDate, formatToman, toPersianDigits } from '../../lib/format.js'

export default function AdminCustomers() {
  const [customers, setCustomers] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    api
      .get('/admin/customers')
      .then((data) => active && setCustomers(data?.customers ?? []))
      .catch((err) => active && setError(err.message))
    return () => {
      active = false
    }
  }, [])

  if (error) return <p className="error-text">{error}</p>

  if (customers === null) {
    return (
      <div style={{ display: 'grid', gap: 10 }}>
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="skeleton" style={{ height: 56 }} />
        ))}
      </div>
    )
  }

  if (customers.length === 0) {
    return (
      <div className="empty-state">
        <Users size={28} />
        <p>هنوز مشتری ثبت‌نام‌شده‌ای وجود ندارد.</p>
      </div>
    )
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>نام و نام خانوادگی</th>
            <th>شماره موبایل</th>
            <th>ایمیل</th>
            <th>تاریخ عضویت</th>
            <th>تعداد سفارش</th>
            <th>مجموع خرید</th>
            <th>آخرین سفارش</th>
          </tr>
        </thead>
        <tbody>
          {customers.map((customer) => (
            <tr key={customer.id}>
              <td>{customer.name}</td>
              <td dir="ltr">{toPersianDigits(customer.phone)}</td>
              <td dir="ltr" className="muted">{customer.email || '—'}</td>
              <td>{formatDate(customer.created_at)}</td>
              <td>{toPersianDigits(customer.order_count ?? 0)}</td>
              <td>{formatToman(customer.total_spent)}</td>
              <td>{customer.last_order_at ? formatDate(customer.last_order_at) : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
