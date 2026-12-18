import { useEffect, useState } from 'react'
import { Layers, Pencil, Plus, Trash2, X } from 'lucide-react'
import { api } from '../../lib/api.js'
import { toPersianDigits } from '../../lib/format.js'
import ImageManager from '../../components/admin/ImageManager.jsx'

const EMPTY_FORM = { name: '', slug: '', description: '', sortOrder: 0, imageUrl: [] }

export default function AdminCategories() {
  const [categories, setCategories] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')

  useEffect(() => {
    let active = true
    api
      .get('/admin/categories')
      .then((data) => active && setCategories(data?.categories ?? []))
      .catch((err) => active && setError(err.message))
    return () => {
      active = false
    }
  }, [])

  function openCreate() {
    setEditing(null)
    setForm(EMPTY_FORM)
    setFormError('')
    setModalOpen(true)
  }

  function openEdit(category) {
    setEditing(category)
    setForm({
      name: category.name ?? '',
      slug: category.slug ?? '',
      description: category.description ?? '',
      sortOrder: category.sort_order ?? 0,
      imageUrl: category.image_url ? [category.image_url] : [],
    })
    setFormError('')
    setModalOpen(true)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!form.name.trim()) {
      setFormError('نام دسته‌بندی را وارد کنید.')
      return
    }
    setSaving(true)
    setFormError('')
    try {
      const payload = {
        name: form.name.trim(),
        slug: form.slug.trim(),
        description: form.description,
        sortOrder: Number(form.sortOrder) || 0,
        imageUrl: form.imageUrl[0] ?? '',
      }
      if (editing) {
        const data = await api.patch(`/admin/categories/${editing.id}`, payload)
        setCategories((current) =>
          current.map((item) => (item.id === editing.id ? data.category : item)),
        )
      } else {
        const data = await api.post('/admin/categories', payload)
        setCategories((current) => [...current, data.category])
      }
      setModalOpen(false)
      setError('')
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(category) {
    if (!window.confirm(`دسته‌بندی «${category.name}» حذف شود؟`)) return
    try {
      await api.del(`/admin/categories/${category.id}`)
      setCategories((current) => current.filter((item) => item.id !== category.id))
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
          افزودن دسته‌بندی
        </button>
      </div>

      {error && <p className="error-text" style={{ marginBottom: 12 }}>{error}</p>}

      {categories === null ? (
        <div style={{ display: 'grid', gap: 10 }}>
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="skeleton" style={{ height: 64 }} />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="empty-state">
          <Layers size={28} />
          <p>هنوز دسته‌بندی‌ای ثبت نشده است.</p>
          <button type="button" className="btn btn-outline btn-sm" onClick={openCreate}>
            افزودن اولین دسته‌بندی
          </button>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>تصویر</th>
                <th>نام</th>
                <th>نامک</th>
                <th>توضیح</th>
                <th>تعداد محصول</th>
                <th>ترتیب</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category.id}>
                  <td>
                    {category.image_url ? (
                      <img className="table-thumb" src={category.image_url} alt={category.name} />
                    ) : (
                      <span className="table-thumb" />
                    )}
                  </td>
                  <td>{category.name}</td>
                  <td dir="ltr">{category.slug}</td>
                  <td className="muted" style={{ maxWidth: 260 }}>{category.description || '—'}</td>
                  <td>{toPersianDigits(category.product_count ?? 0)}</td>
                  <td>{toPersianDigits(category.sort_order ?? 0)}</td>
                  <td>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="icon-btn"
                        title="ویرایش دسته‌بندی"
                        onClick={() => openEdit(category)}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn danger"
                        title="حذف دسته‌بندی"
                        onClick={() => handleDelete(category)}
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
              <h3>{editing ? 'ویرایش دسته‌بندی' : 'افزودن دسته‌بندی'}</h3>
              <button type="button" className="modal-close" onClick={() => setModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            {formError && <p className="error-text" style={{ marginBottom: 12 }}>{formError}</p>}
            <div className="admin-form">
              <div className="admin-form-grid">
                <div className="field">
                  <label className="label" htmlFor="c-name">نام دسته‌بندی</label>
                  <input
                    id="c-name"
                    className="input"
                    type="text"
                    value={form.name}
                    onChange={(event) => setForm({ ...form, name: event.target.value })}
                  />
                </div>
                <div className="field">
                  <label className="label" htmlFor="c-slug">نامک (اختیاری)</label>
                  <input
                    id="c-slug"
                    className="input"
                    type="text"
                    dir="ltr"
                    placeholder="marble"
                    value={form.slug}
                    onChange={(event) => setForm({ ...form, slug: event.target.value })}
                  />
                </div>
                <div className="field">
                  <label className="label" htmlFor="c-order">ترتیب نمایش</label>
                  <input
                    id="c-order"
                    className="input"
                    type="number"
                    dir="ltr"
                    value={form.sortOrder}
                    onChange={(event) => setForm({ ...form, sortOrder: event.target.value })}
                  />
                </div>
              </div>
              <div className="field">
                <label className="label" htmlFor="c-desc">توضیح</label>
                <textarea
                  id="c-desc"
                  className="textarea"
                  rows={3}
                  style={{ minHeight: 90 }}
                  value={form.description}
                  onChange={(event) => setForm({ ...form, description: event.target.value })}
                />
              </div>
              <ImageManager
                label="تصویر دسته‌بندی"
                multiple={false}
                images={form.imageUrl}
                onChange={(imageUrl) => setForm({ ...form, imageUrl })}
              />
              <button type="submit" className="btn btn-gold" disabled={saving}>
                {saving ? 'در حال ذخیره…' : editing ? 'ذخیره تغییرات' : 'افزودن دسته‌بندی'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
