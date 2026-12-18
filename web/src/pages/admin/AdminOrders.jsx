import { useEffect, useState } from 'react'
import { MessageCircle, Phone, Save, X } from 'lucide-react'
import { api } from '../../lib/api.js'
import {
  ORDER_STATUSES,
  formatDateTime,
  formatToman,
  orderStatus,
  toPersianDigits,
} from '../../lib/format.js'

function waLink(phone) {
  const digits = String(phone ?? '').replace(/\D/g, '')
  const normalized = digits.startsWith('0') ? `98${digits.slice(1)}` : digits
  return `https://wa.me/${normalized}`
}

export default function AdminOrders() {
  const [orders, setOrders] = useState(null)
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [draft, setDraft] = useState({ status: '', adminNotes: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [modalError, setModalError] = useState('')

  useEffect(() => {
    let active = true
    const timer = setTimeout(() => {
      const params = []
      if (status) params.push(`status=${encodeURIComponent(status)}`)
      if (search.trim()) params.push(`search=${encodeURIComponent(search.trim())}`)
      const query = params.length ? `?${params.join('&')}` : ''
      api
        .get(`/admin/orders${query}`)
        .then((data) => {
          if (!active) return
          setOrders(data?.orders ?? [])
          setError('')
        })
        .catch((err) => active && setError(err.message))
    }, 300)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [status, search])

  function openOrder(order) {
    setSelected(order)
    setDraft({ status: order.status, adminNotes: order.admin_notes ?? '' })
    setModalError('')
  }

  async function handleSave() {
    setSaving(true)
    setModalError('')
    try {
      const data = await api.patch(`/admin/orders/${selected.id}`, {
        status: draft.status,
        adminNotes: draft.adminNotes,
      })
      const saved = data?.order ?? {}
      setOrders((current) =>
        current.map((item) =>
          item.id === selected.id
            ? { ...item, status: saved.status ?? draft.status, admin_notes: saved.admin_notes ?? draft.adminNotes }
            : item,
        ),
      )
      setSelected(null)
      setError('')
    } catch (err) {
      setModalError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="tab-row">
        <button
          type="button"
          className={`tab${status === '' ? ' active' : ''}`}
          onClick={() => setStatus('')}
        >
          همه
        </button>
        {ORDER_STATUSES.map((item) => (
          <button
            type="button"
            key={item.value}
            className={`tab${status === item.value ? ' active' : ''}`}
            onClick={() => setStatus(item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="admin-toolbar">
        <input
          className="input search-input"
          type="text"
          placeholder="جستجوی شماره سفارش، نام مشتری یا شماره تماس…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      {error && <p className="error-text" style={{ marginBottom: 12 }}>{error}</p>}

      {orders === null ? (
        <div style={{ display: 'grid', gap: 10 }}>
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="skeleton" style={{ height: 56 }} />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="empty-state">
          <p>سفارشی با این مشخصات یافت نشد.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>شماره سفارش</th>
                <th>مشتری</th>
                <th>شماره تماس</th>
                <th>اقلام</th>
                <th>مبلغ کل</th>
                <th>تاریخ ثبت</th>
                <th>وضعیت</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const meta = orderStatus(order.status)
                const items = order.items ?? []
                return (
                  <tr
                    key={order.id}
                    onClick={() => openOrder(order)}
                    style={{ cursor: 'pointer' }}
                    title="مشاهده جزئیات سفارش"
                  >
                    <td dir="ltr">{order.order_number}</td>
                    <td>{order.customer_name}</td>
                    <td dir="ltr">{toPersianDigits(order.phone)}</td>
                    <td>
                      {items.length === 0
                        ? '—'
                        : `${items[0].name}${items.length > 1 ? ` و ${toPersianDigits(items.length - 1)} قلم دیگر` : ''}`}
                    </td>
                    <td>{formatToman(order.total_amount)}</td>
                    <td>{formatDateTime(order.created_at)}</td>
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

      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div className="modal" onClick={(event) => event.stopPropagation()}>
            <div className="modal-head">
              <h3>سفارش {toPersianDigits(selected.order_number)}</h3>
              <button type="button" className="modal-close" onClick={() => setSelected(null)}>
                <X size={16} />
              </button>
            </div>

            <div className="order-detail-grid">
              {modalError && <p className="error-text">{modalError}</p>}

              <div className="detail-list">
                <div>
                  <span>مشتری</span>
                  <span>{selected.customer_name}</span>
                </div>
                <div>
                  <span>شماره تماس</span>
                  <span dir="ltr">{toPersianDigits(selected.phone)}</span>
                </div>
                {selected.city && (
                  <div>
                    <span>شهر</span>
                    <span>{selected.city}</span>
                  </div>
                )}
                <div>
                  <span>تاریخ ثبت</span>
                  <span>{formatDateTime(selected.created_at)}</span>
                </div>
                <div>
                  <span>مبلغ کل</span>
                  <span>{formatToman(selected.total_amount)}</span>
                </div>
                {selected.notes && (
                  <div>
                    <span>یادداشت مشتری</span>
                    <span>{selected.notes}</span>
                  </div>
                )}
              </div>

              <div className="row" style={{ flexWrap: 'wrap' }}>
                <a className="btn btn-outline btn-sm" href={`tel:${selected.phone}`}>
                  <Phone size={14} />
                  تماس
                </a>
                <a
                  className="btn btn-outline btn-sm"
                  href={waLink(selected.phone)}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MessageCircle size={14} />
                  واتس‌اپ
                </a>
              </div>

              <div>
                <span className="label">اقلام سفارش</span>
                {(selected.items ?? []).map((item) => (
                  <div className="order-item-row" key={item.id}>
                    <span>
                      {item.name}
                      {item.code ? <span className="muted" dir="ltr"> ({item.code})</span> : null}
                    </span>
                    <span>{toPersianDigits(item.quantity)} عدد</span>
                    <span>{formatToman((Number(item.unitPrice) || 0) * (Number(item.quantity) || 1))}</span>
                  </div>
                ))}
              </div>

              <div className="field">
                <label className="label" htmlFor="o-status">وضعیت سفارش</label>
                <select
                  id="o-status"
                  className="select"
                  value={draft.status}
                  onChange={(event) => setDraft({ ...draft, status: event.target.value })}
                >
                  {ORDER_STATUSES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label className="label" htmlFor="o-notes">یادداشت مدیر</label>
                <textarea
                  id="o-notes"
                  className="textarea"
                  rows={3}
                  style={{ minHeight: 90 }}
                  value={draft.adminNotes}
                  onChange={(event) => setDraft({ ...draft, adminNotes: event.target.value })}
                />
              </div>

              <button type="button" className="btn btn-gold" disabled={saving} onClick={handleSave}>
                {saving ? <span className="spinner" /> : <Save size={16} />}
                {saving ? 'در حال ذخیره…' : 'ذخیره تغییرات'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
