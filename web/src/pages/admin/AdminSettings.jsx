import { useEffect, useState } from 'react'
import { Check, Save } from 'lucide-react'
import { api } from '../../lib/api.js'
import ImageManager from '../../components/admin/ImageManager.jsx'

const EMPTY = {
  brand: { name: '', nameEn: '', slogan: '' },
  hero: { image: [], title: '', subtitle: '', primaryCta: '', secondaryCta: '' },
  about: { title: '', body: '', image: [] },
  contact: {
    phone: '',
    mobile: '',
    whatsapp: '',
    instagram: '',
    email: '',
    address: '',
    hours: '',
  },
  footer: { about: '', copyright: '' },
  content: {
    categoriesTitle: '',
    categoriesSubtitle: '',
    projectsTitle: '',
    projectsSubtitle: '',
    whyTitle: '',
    testimonialsTitle: '',
    contactTitle: '',
  },
}



export default function AdminSettings() {
  const [settings, setSettings] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let active = true
    api
      .get('/admin/settings')
      .then((data) => {
        if (!active) return
        const raw = data?.settings ?? {}
        setSettings({
          brand: { ...EMPTY.brand, ...(raw.brand ?? {}) },
          hero: {
            ...EMPTY.hero,
            ...(raw.hero ?? {}),
            image: raw.hero?.image ? [raw.hero.image] : [],
          },
          about: {
            ...EMPTY.about,
            ...(raw.about ?? {}),
            image: raw.about?.image ? [raw.about.image] : [],
          },
          contact: { ...EMPTY.contact, ...(raw.contact ?? {}) },
          footer: { ...EMPTY.footer, ...(raw.footer ?? {}) },
          content: { ...EMPTY.content, ...(raw.content ?? {}) },
        })
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [])

  function set(section, key, value) {
    setSettings((current) => ({
      ...current,
      [section]: { ...current[section], [key]: value },
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      const payload = {
        ...settings,
        hero: { ...settings.hero, image: settings.hero.image[0] ?? '' },
        about: { ...settings.about, image: settings.about.image[0] ?? '' },
      }
      await api.put('/admin/settings', { settings: payload })
      setSuccess('تغییرات ذخیره شد')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'grid', gap: 16 }}>
        <div className="skeleton" style={{ height: 180 }} />
        <div className="skeleton" style={{ height: 220 }} />
        <div className="skeleton" style={{ height: 180 }} />
      </div>
    )
  }

  if (!settings) {
    return <p className="error-text">{error || 'بارگذاری تنظیمات با خطا مواجه شد.'}</p>
  }

  function field(section, key, label, extra = {}) {
    return (
      <div className="field" key={`${section}.${key}`}>
        <label className="label" htmlFor={`s-${section}-${key}`}>
          {label}
        </label>
        <input
          id={`s-${section}-${key}`}
          className="input"
          type="text"
          value={settings[section]?.[key] ?? ''}
          onChange={(event) => set(section, key, event.target.value)}
          {...extra}
        />
      </div>
    )
  }

  return (
    <form className="admin-form" onSubmit={handleSubmit} noValidate>
      {error && <p className="error-text">{error}</p>}
      {success && (
        <p className="badge badge-success" role="status">
          <Check size={13} />
          {success}
        </p>
      )}

      <section className="form-section">
        <h3>هویت برند</h3>
        <div className="admin-form-grid">
          {field('brand', 'name', 'نام برند')}
          {field('brand', 'nameEn', 'نام لاتین برند', { dir: 'ltr' })}
          {field('brand', 'slogan', 'شعار برند')}
        </div>
      </section>

      <section className="form-section">
        <h3>بخش اصلی (هیرو)</h3>
        <ImageManager
          label="تصویر بخش اصلی"
          multiple={false}
          images={settings.hero.image}
          onChange={(image) => set('hero', 'image', image)}
        />
        <div className="admin-form-grid">
          {field('hero', 'title', 'عنوان')}
          {field('hero', 'subtitle', 'زیرعنوان')}
          {field('hero', 'primaryCta', 'متن دکمه اصلی')}
          {field('hero', 'secondaryCta', 'متن دکمه دوم')}
        </div>
      </section>

      <section className="form-section">
        <h3>درباره ما</h3>
        <div className="admin-form-grid">
          {field('about', 'title', 'عنوان بخش')}
        </div>
        <div className="field">
          <label className="label" htmlFor="s-about-body">متن درباره ما</label>
          <textarea
            id="s-about-body"
            className="textarea"
            value={settings.about.body}
            onChange={(event) => set('about', 'body', event.target.value)}
          />
        </div>
        <ImageManager
          label="تصویر بخش درباره ما"
          multiple={false}
          images={settings.about.image}
          onChange={(image) => set('about', 'image', image)}
        />
      </section>

      <section className="form-section">
        <h3>اطلاعات تماس</h3>
        <div className="admin-form-grid">
          {field('contact', 'phone', 'تلفن ثابت', { dir: 'ltr' })}
          {field('contact', 'mobile', 'شماره موبایل', { dir: 'ltr' })}
          {field('contact', 'whatsapp', 'شماره واتس‌اپ (با 98)', { dir: 'ltr' })}
          {field('contact', 'instagram', 'شناسه اینستاگرام', { dir: 'ltr' })}
          {field('contact', 'email', 'ایمیل', { dir: 'ltr', type: 'email' })}
          {field('contact', 'hours', 'ساعات کاری')}
          {field('contact', 'address', 'آدرس')}
        </div>
      </section>

      <section className="form-section">
        <h3>فوتر</h3>
        <div className="field">
          <label className="label" htmlFor="s-footer-about">متن معرفی در فوتر</label>
          <textarea
            id="s-footer-about"
            className="textarea"
            rows={3}
            style={{ minHeight: 90 }}
            value={settings.footer.about}
            onChange={(event) => set('footer', 'about', event.target.value)}
          />
        </div>
        <div className="admin-form-grid">
          {field('footer', 'copyright', 'متن کپی‌رایت')}
        </div>
      </section>

      <section className="form-section">
        <h3>عنوان بخش‌ها</h3>
        <div className="admin-form-grid">
          {field('content', 'categoriesTitle', 'عنوان بخش دسته‌بندی‌ها')}
          {field('content', 'categoriesSubtitle', 'زیرعنوان بخش دسته‌بندی‌ها')}
          {field('content', 'projectsTitle', 'عنوان بخش پروژه‌ها')}
          {field('content', 'projectsSubtitle', 'زیرعنوان بخش پروژه‌ها')}
          {field('content', 'whyTitle', 'عنوان بخش مزایا')}
          {field('content', 'testimonialsTitle', 'عنوان بخش نظرات مشتریان')}
          {field('content', 'contactTitle', 'عنوان بخش تماس')}
        </div>
      </section>

      <div className="between">
        <p className="hint">تغییرات پس از ذخیره، در سایت اعمال می‌شود.</p>
        <button type="submit" className="btn btn-gold" disabled={saving}>
          {saving ? <span className="spinner" /> : <Save size={16} />}
          {saving ? 'در حال ذخیره…' : 'ذخیره تنظیمات'}
        </button>
      </div>
    </form>
  )
}
