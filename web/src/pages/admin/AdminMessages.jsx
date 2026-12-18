import { useEffect, useState } from 'react'
import { Check, MailOpen, MessageCircle, Phone, Trash2, Undo2 } from 'lucide-react'
import { api } from '../../lib/api.js'
import { formatDateTime, toPersianDigits } from '../../lib/format.js'

function waLink(phone) {
  const digits = String(phone ?? '').replace(/\D/g, '')
  const normalized = digits.startsWith('0') ? `98${digits.slice(1)}` : digits
  return `https://wa.me/${normalized}`
}

export default function AdminMessages() {
  const [messages, setMessages] = useState(null)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState('')

  useEffect(() => {
    let active = true
    api
      .get('/admin/messages')
      .then((data) => active && setMessages(data?.messages ?? []))
      .catch((err) => active && setError(err.message))
    return () => {
      active = false
    }
  }, [])

  async function toggleRead(message) {
    setBusyId(message.id)
    try {
      const data = await api.patch(`/admin/messages/${message.id}`, { isRead: !message.is_read })
      const updated = data?.message
      setMessages((current) =>
        current.map((item) =>
          item.id === message.id ? { ...item, is_read: updated ? updated.is_read : !message.is_read } : item,
        ),
      )
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId('')
    }
  }

  async function handleDelete(message) {
    if (!window.confirm('این پیام حذف شود؟')) return
    setBusyId(message.id)
    try {
      await api.del(`/admin/messages/${message.id}`)
      setMessages((current) => current.filter((item) => item.id !== message.id))
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId('')
    }
  }

  if (error && messages === null) return <p className="error-text">{error}</p>

  if (messages === null) {
    return (
      <div style={{ display: 'grid', gap: 10 }}>
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="skeleton" style={{ height: 120 }} />
        ))}
      </div>
    )
  }

  if (messages.length === 0) {
    return (
      <div className="empty-state">
        <MailOpen size={28} />
        <p>پیامی از فرم تماس دریافت نشده است.</p>
      </div>
    )
  }

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      {error && <p className="error-text">{error}</p>}
      {messages.map((message) => (
        <article
          key={message.id}
          className="admin-panel"
          style={{ opacity: message.is_read ? 0.75 : 1 }}
        >
          <div className="admin-panel-head">
            <h2>
              {message.name}
              {message.subject ? <span className="muted"> — {message.subject}</span> : null}
            </h2>
            <span className={`badge ${message.is_read ? 'badge-success' : 'badge-gold'}`}>
              {message.is_read ? 'خوانده شده' : 'جدید'}
            </span>
          </div>
          <p style={{ fontSize: 14, lineHeight: 1.9, marginBottom: 12 }}>{message.message}</p>
          <div className="between" style={{ flexWrap: 'wrap' }}>
            <span className="muted" style={{ fontSize: 12 }}>
              <span dir="ltr">{toPersianDigits(message.phone)}</span>
              {' — '}
              {formatDateTime(message.created_at)}
            </span>
            <div className="row" style={{ flexWrap: 'wrap' }}>
              <a className="btn btn-outline btn-sm" href={`tel:${message.phone}`}>
                <Phone size={14} />
                تماس
              </a>
              <a
                className="btn btn-outline btn-sm"
                href={waLink(message.phone)}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle size={14} />
                واتس‌اپ
              </a>
              <button
                type="button"
                className="btn btn-dark btn-sm"
                disabled={busyId === message.id}
                onClick={() => toggleRead(message)}
              >
                {message.is_read ? <Undo2 size={14} /> : <Check size={14} />}
                {message.is_read ? 'علامت‌گذاری به‌عنوان نخوانده' : 'علامت‌گذاری به‌عنوان خوانده‌شده'}
              </button>
              <button
                type="button"
                className="btn btn-dark btn-sm"
                disabled={busyId === message.id}
                onClick={() => handleDelete(message)}
              >
                <Trash2 size={14} />
                حذف
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}
