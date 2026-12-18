import { useEffect, useState } from 'react'
import { Pencil, Plus, Star, Trash2, X } from 'lucide-react'
import { api } from '../../lib/api.js'
import { toPersianDigits } from '../../lib/format.js'
import ImageManager from '../../components/admin/ImageManager.jsx'

const EMPTY_FORM = {
  customerName: '',
  content: '',
  rating: 5,
  avatarUrl: [],
  isPublished: true,
  sortOrder: 0,
}

function stars(rating) {
  return Array.from({ length: 5 }, (_, index) => (
    <Star
      key={index}
      size={14}
      style={{ color: index < Number(rating) ? 'var(--gold)' : '#4a4a4a' }}
    />
  ))
}

export default function AdminTestimonials() {
  const [testimonials, setTestimonials] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')

  useEffect(() => {
    let active = true
    api
      .get('/admin/testimonials')
      .then((data) => active && setTestimonials(data?.testimonials ?? []))
      .catch((err) => active && setError(err.message))
    return () => {
      active = false
    }
  }, [])

  async function refresh() {
    const data = await api.get('/admin/testimonials')
    setTestimonials(data?.testimonials ?? [])
  }

  function openCreate() {
    setEditing(null)
    setForm(EMPTY_FORM)
    setFormError('')
    setModalOpen(true)
  }

  function openEdit(item) {
    setEditing(item)
    setForm({
      customerName: item.customer_name ?? '',
      content: item.content ?? '',
      rating: item.rating ?? 5,
      avatarUrl: item.avatar_url ? [item.avatar_url] : [],
      isPublished: item.is_published !== false,
      sortOrder: item.sort_order ?? 0,
    })
    setFormError('')
    setModalOpen(true)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!form.customerName.trim() || form.content.trim().length < 5) {
      setFormError('نام مشتری و متن نظر را کامل وارد کنید.')
      return
    }
    setSaving(true)
    setFormError('')
    try {
      const payload = {
        customerName: form.customerName.trim(),
        content: form.content.trim(),
        rating: Number(form.rating) || 5,
        avatarUrl: form.avatarUrl[0] ?? '',
        isPublished: form.isPublished,
        sortOrder: Number(form.sortOrder) || 0,
      }
      if (editing) {
        await api.patch(`/admin/testimonials/${editing.id}`, payload)
      } else {
        await api.post('/admin/testimonials', payload)
      }
      await refresh()
      setModalOpen(false)
      setError('')
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(item) {
    if (!window.confirm(`نظر «${item.customer_name}» حذف شود؟`)) return
    try {
      await api.del(`/admin/testimonials/${item.id}`)
      setTestimonials((current) => current.filter((entry) => entry.id !== item.id))
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div>
      <div className="admin-toolbar">
        <button type="button" className="btn btn-gold" onClick={openCreate}>
          <Plus size={16} />
          افزودن نظر مشتری
        </button>
      </div>

      {error && <p className="error-text" style={{ marginBottom: 12 }}>{error}</p>}

      {testimonials === null ? (
        <div style={{ display: 'grid', gap: 10 }}>
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="skeleton" style={{ height: 96 }} />
          ))}
        </div>
      ) : testimonials.length === 0 ? (
        <div className="empty-state">
          <Star size={28} />
          <p>هنوز نظری ثبت نشده است.</p>
          <button type="button" className="btn btn-outline btn-sm" onClick={openCreate}>
            افزودن اولین نظر
          </button>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>مشتری</th>
                <th>متن نظر</th>
                <th>امتیاز</th>
                <th>ترتیب</th>
                <th>وضعیت</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {testimonials.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className="row">
                      {item.avatar_url ? (
                        <img className="avatar" src={item.avatar_url} alt={item.customer_name} />
                      ) : (
                        <span className="avatar">{(item.customer_name || '؟').charAt(0)}</span>
                      )}
                      {item.customer_name}
                    </div>
                  </td>
                  <td className="muted" style={{ maxWidth: 340 }}>{item.content}</td>
                  <td>
                    <div className="row" style={{ gap: 2 }}>{stars(item.rating)}</div>
                  </td>
                  <td>{toPersianDigits(item.sort_order ?? 0)}</td>
                  <td>
                    {item.is_published ? (
                      <span className="badge badge-success">منتشر شده</span>
                    ) : (
                      <span className="badge badge-danger">پیش‌نویس</span>
                    )}
                  </td>
                  <td>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="icon-btn"
                        title="ویرایش نظر"
                        onClick={() => openEdit(item)}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn danger"
                        title="حذف نظر"
                        onClick={() => handleDelete(item)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <form
            className="modal"
            onClick={(event) => event.stopPropagation()}
            onSubmit={handleSubmit}
            noValidate
          >
            <div className="modal-head">
              <h3>{editing ? 'ویرایش نظر مشتری' : 'افزودن نظر مشتری'}</h3>
              <button type="button" className="modal-close" onClick={() => setModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            {formError && <p className="error-text" style={{ marginBottom: 12 }}>{formError}</p>}
            <div className="admin-form">
              <div className="admin-form-grid">
                <div className="field">
                  <label className="label" htmlFor="t-name">نام مشتری</label>
                  <input
                    id="t-name"
                    className="input"
                    type="text"
                    value={form.customerName}
                    onChange={(event) => setForm({ ...form, customerName: event.target.value })}
                  />
                </div>
                <div className="field">
                  <label className="label" htmlFor="t-rating">امتیاز</label>
                  <select
                    id="t-rating"
                    className="select"
                    value={form.rating}
                    onChange={(event) => setForm({ ...form, rating: Number(event.target.value) })}
                  >
                    {[1, 2, 3, 4, 5].map((value) => (
                      <option key={value} value={value}>
                        {toPersianDigits(value)} از ۵
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label className="label" htmlFor="t-order">ترتیب نمایش</label>
                  <input
                    id="t-order"
                    className="input"
                    type="number"
                    dir="ltr"
                    value={form.sortOrder}
                    onChange={(event) => setForm({ ...form, sortOrder: event.target.value })}
                  />
                </div>
              </div>
              <div className="field">
                <label className="label" htmlFor="t-content">متن نظر</label>
                <textarea
                  id="t-content"
                  className="textarea"
                  rows={3}
                  style={{ minHeight: 100 }}
                  value={form.content}
                  onChange={(event) => setForm({ ...form, content: event.target.value })}
                />
              </div>
              <ImageManager
                label="تصویر مشتری"
                multiple={false}
                images={form.avatarUrl}
                onChange={(avatarUrl) => setForm({ ...form, avatarUrl })}
              />
              <label className="switch">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(event) => setForm({ ...form, isPublished: event.target.checked })}
                />
                انتشار در سایت
              </label>
              <button type="submit" className="btn btn-gold" disabled={saving}>
                {saving ? 'در حال ذخیره…' : editing ? 'ذخیره تغییرات' : 'افزودن نظر'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
