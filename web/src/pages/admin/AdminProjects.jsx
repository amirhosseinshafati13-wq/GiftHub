import { useEffect, useState } from 'react'
import { Building2, Pencil, Plus, Trash2, X } from 'lucide-react'
import { api } from '../../lib/api.js'
import { toPersianDigits } from '../../lib/format.js'
import ImageManager from '../../components/admin/ImageManager.jsx'

const EMPTY_FORM = {
  title: '',
  subtitle: '',
  description: '',
  imageUrl: [],
  sortOrder: 0,
  isPublished: true,
}

export default function AdminProjects() {
  const [projects, setProjects] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')

  useEffect(() => {
    let active = true
    api
      .get('/admin/projects')
      .then((data) => active && setProjects(data?.projects ?? []))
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

  function openEdit(project) {
    setEditing(project)
    setForm({
      title: project.title ?? '',
      subtitle: project.subtitle ?? '',
      description: project.description ?? '',
      imageUrl: project.image_url ? [project.image_url] : [],
      sortOrder: project.sort_order ?? 0,
      isPublished: project.is_published !== false,
    })
    setFormError('')
    setModalOpen(true)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!form.title.trim()) {
      setFormError('عنوان پروژه را وارد کنید.')
      return
    }
    setSaving(true)
    setFormError('')
    try {
      const payload = {
        title: form.title.trim(),
        subtitle: form.subtitle,
        description: form.description,
        imageUrl: form.imageUrl[0] ?? '',
        sortOrder: Number(form.sortOrder) || 0,
        isPublished: form.isPublished,
      }
      if (editing) {
        const data = await api.patch(`/admin/projects/${editing.id}`, payload)
        setProjects((current) =>
          current.map((item) => (item.id === editing.id ? data.project : item)),
        )
      } else {
        const data = await api.post('/admin/projects', payload)
        setProjects((current) => [...current, data.project])
      }
      setModalOpen(false)
      setError('')
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(project) {
    if (!window.confirm(`پروژه «${project.title}» حذف شود؟`)) return
    try {
      await api.del(`/admin/projects/${project.id}`)
      setProjects((current) => current.filter((item) => item.id !== project.id))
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
          افزودن پروژه
        </button>
      </div>

      {error && <p className="error-text" style={{ marginBottom: 12 }}>{error}</p>}

      {projects === null ? (
        <div style={{ display: 'grid', gap: 10 }}>
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="skeleton" style={{ height: 96 }} />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="empty-state">
          <Building2 size={28} />
          <p>هنوز پروژه‌ای ثبت نشده است.</p>
          <button type="button" className="btn btn-outline btn-sm" onClick={openCreate}>
            افزودن اولین پروژه
          </button>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>تصویر</th>
                <th>عنوان</th>
                <th>زیرعنوان</th>
                <th>ترتیب</th>
                <th>وضعیت</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr key={project.id}>
                  <td>
                    {project.image_url ? (
                      <img className="table-thumb" src={project.image_url} alt={project.title} />
                    ) : (
                      <span className="table-thumb" />
                    )}
                  </td>
                  <td>{project.title}</td>
                  <td className="muted" style={{ maxWidth: 280 }}>{project.subtitle || '—'}</td>
                  <td>{toPersianDigits(project.sort_order ?? 0)}</td>
                  <td>
                    {project.is_published ? (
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
                        title="ویرایش پروژه"
                        onClick={() => openEdit(project)}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn danger"
                        title="حذف پروژه"
                        onClick={() => handleDelete(project)}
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
              <h3>{editing ? 'ویرایش پروژه' : 'افزودن پروژه'}</h3>
              <button type="button" className="modal-close" onClick={() => setModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            {formError && <p className="error-text" style={{ marginBottom: 12 }}>{formError}</p>}
            <div className="admin-form">
              <div className="admin-form-grid">
                <div className="field">
                  <label className="label" htmlFor="pr-title">عنوان پروژه</label>
                  <input
                    id="pr-title"
                    className="input"
                    type="text"
                    value={form.title}
                    onChange={(event) => setForm({ ...form, title: event.target.value })}
                  />
                </div>
                <div className="field">
                  <label className="label" htmlFor="pr-subtitle">زیرعنوان</label>
                  <input
                    id="pr-subtitle"
                    className="input"
                    type="text"
                    value={form.subtitle}
                    onChange={(event) => setForm({ ...form, subtitle: event.target.value })}
                  />
                </div>
                <div className="field">
                  <label className="label" htmlFor="pr-order">ترتیب نمایش</label>
                  <input
                    id="pr-order"
                    className="input"
                    type="number"
                    dir="ltr"
                    value={form.sortOrder}
                    onChange={(event) => setForm({ ...form, sortOrder: event.target.value })}
                  />
                </div>
              </div>
              <div className="field">
                <label className="label" htmlFor="pr-desc">توضیحات</label>
                <textarea
                  id="pr-desc"
                  className="textarea"
                  rows={3}
                  style={{ minHeight: 100 }}
                  value={form.description}
                  onChange={(event) => setForm({ ...form, description: event.target.value })}
                />
              </div>
              <ImageManager
                label="تصویر پروژه"
                multiple={false}
                images={form.imageUrl}
                onChange={(imageUrl) => setForm({ ...form, imageUrl })}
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
                {saving ? 'در حال ذخیره…' : editing ? 'ذخیره تغییرات' : 'افزودن پروژه'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
