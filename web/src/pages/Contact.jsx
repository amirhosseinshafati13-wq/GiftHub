import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CircleCheckBig,
  Clock,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react'
import { api } from '../lib/api.js'
import { useSettings } from '../context/SettingsContext.jsx'
import { useReveal } from '../lib/useReveal.js'

const EMPTY_FORM = { name: '', phone: '', subject: '', message: '' }

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹'
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩'

/** Converts Persian/Arabic digits to Latin digits. */
function toLatinDigits(value) {
  return String(value ?? '').replace(/[۰-۹٠-٩]/g, (char) => {
    const persian = PERSIAN_DIGITS.indexOf(char)
    if (persian > -1) return String(persian)
    return String(ARABIC_DIGITS.indexOf(char))
  })
}

function digitsOnly(value) {
  return toLatinDigits(value).replace(/\D/g, '')
}

function validate(values) {
  const errors = {}
  if (values.name.trim().length < 3) errors.name = 'نام خود را کامل وارد کنید (حداقل ۳ حرف).'
  if (!/^09\d{9}$/.test(digitsOnly(values.phone))) {
    errors.phone = 'شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.'
  }
  if (!values.subject.trim()) errors.subject = 'موضوع پیام را وارد کنید.'
  if (values.message.trim().length < 10) errors.message = 'متن پیام باید حداقل ۱۰ کاراکتر باشد.'
  return errors
}

export default function Contact() {
  const { settings } = useSettings()
  const contact = settings?.contact || {}
  const [values, setValues] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  useReveal(settings)

  const rows = []
  if (contact.phone) {
    rows.push({
      key: 'phone',
      icon: Phone,
      label: 'تلفن',
      value: contact.phone,
      href: `tel:${digitsOnly(contact.phone)}`,
    })
  }
  if (contact.mobile) {
    rows.push({
      key: 'mobile',
      icon: Phone,
      label: 'موبایل',
      value: contact.mobile,
      href: `tel:${digitsOnly(contact.mobile)}`,
    })
  }
  if (contact.whatsapp) {
    rows.push({
      key: 'whatsapp',
      icon: MessageCircle,
      label: 'واتس‌اپ',
      value: contact.whatsapp,
      href: `https://wa.me/${digitsOnly(contact.whatsapp)}`,
      external: true,
    })
  }
  if (contact.instagram) {
    rows.push({
      key: 'instagram',
      icon: Instagram,
      label: 'اینستاگرام',
      value: contact.instagram,
      href: `https://instagram.com/${String(contact.instagram).replace(/^@/, '').trim()}`,
      external: true,
    })
  }
  if (contact.address) {
    rows.push({ key: 'address', icon: MapPin, label: 'نشانی', value: contact.address })
  }
  if (contact.hours) {
    rows.push({ key: 'hours', icon: Clock, label: 'ساعات کاری', value: contact.hours })
  }
  if (contact.email) {
    rows.push({
      key: 'email',
      icon: Mail,
      label: 'ایمیل',
      value: contact.email,
      href: `mailto:${String(contact.email).trim()}`,
    })
  }

  const update = (field) => (event) => {
    const value = event.target.value
    setValues((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setServerError('')
    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setSending(true)
    try {
      await api.post('/contact', {
        name: values.name.trim(),
        phone: digitsOnly(values.phone),
        subject: values.subject.trim(),
        message: values.message.trim(),
      })
      setValues(EMPTY_FORM)
      setErrors({})
      setSent(true)
    } catch (err) {
      setServerError(err?.message || 'ارسال پیام ممکن نشد. لطفاً دوباره تلاش کنید.')
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      <header className="page-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="مسیر صفحه">
            <Link to="/">صفحه اصلی</Link>
            <span>/</span>
            <span>تماس با ما</span>
          </nav>
          <h1>{settings?.content?.contactTitle || 'برای انتخابی ماندگار، با ما در ارتباط باشید'}</h1>
          <p>
            فرم زیر را تکمیل کنید یا از راه‌های ارتباطی ما استفاده کنید؛ کارشناسان امیران استون پاسخگوی شما
            هستند.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="container">
          <div className="contact-split">
            <div className="contact-info" data-reveal>
              {rows.length ? (
                rows.map((row) => {
                  const Icon = row.icon
                  const body = (
                    <>
                      <Icon size={20} aria-hidden="true" />
                      <div>
                        <strong>{row.label}</strong>
                        <span>{row.value}</span>
                      </div>
                    </>
                  )
                  return row.href ? (
                    <a
                      key={row.key}
                      className="contact-line"
                      href={row.href}
                      target={row.external ? '_blank' : undefined}
                      rel={row.external ? 'noreferrer' : undefined}
                    >
                      {body}
                    </a>
                  ) : (
                    <div key={row.key} className="contact-line">
                      {body}
                    </div>
                  )
                })
              ) : (
                <div className="empty-state">
                  <MessageCircle size={32} className="gold" />
                  <p>راه‌های ارتباطی هنوز ثبت نشده است؛ از فرم روبه‌رو پیام خود را برای ما بفرستید.</p>
                </div>
              )}
            </div>

            <div className="panel" data-reveal>
              {sent ? (
                <div className="empty-state" style={{ borderStyle: 'solid', borderColor: 'rgba(201,164,76,0.35)' }}>
                  <CircleCheckBig size={40} className="gold" />
                  <h2 style={{ fontSize: 20 }}>پیام شما ثبت شد</h2>
                  <p>پیام شما ثبت شد؛ کارشناسان ما به‌زودی تماس می‌گیرند.</p>
                  <button type="button" className="btn btn-outline" onClick={() => setSent(false)}>
                    ارسال پیام جدید
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate style={{ display: 'grid', gap: 16 }}>
                  <h2 style={{ fontSize: 20 }}>ارسال پیام</h2>

                  <div className="form-grid">
                    <div className="field">
                      <label className="label" htmlFor="contact-name">
                        نام <span className="req">*</span>
                      </label>
                      <input
                        id="contact-name"
                        className="input"
                        type="text"
                        name="name"
                        value={values.name}
                        onChange={update('name')}
                        placeholder="نام و نام خانوادگی"
                        autoComplete="name"
                      />
                      {errors.name ? <span className="error-text">{errors.name}</span> : null}
                    </div>

                    <div className="field">
                      <label className="label" htmlFor="contact-phone">
                        شماره موبایل <span className="req">*</span>
                      </label>
                      <input
                        id="contact-phone"
                        className="input"
                        type="tel"
                        name="phone"
                        inputMode="numeric"
                        dir="ltr"
                        value={values.phone}
                        onChange={update('phone')}
                        placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                        autoComplete="tel"
                      />
                      {errors.phone ? <span className="error-text">{errors.phone}</span> : null}
                    </div>

                    <div className="field span-2">
                      <label className="label" htmlFor="contact-subject">
                        موضوع پیام <span className="req">*</span>
                      </label>
                      <input
                        id="contact-subject"
                        className="input"
                        type="text"
                        name="subject"
                        value={values.subject}
                        onChange={update('subject')}
                        placeholder="مثلاً استعلام قیمت سنگ مرمریت"
                      />
                      {errors.subject ? <span className="error-text">{errors.subject}</span> : null}
                    </div>

                    <div className="field span-2">
                      <label className="label" htmlFor="contact-message">
                        متن پیام <span className="req">*</span>
                      </label>
                      <textarea
                        id="contact-message"
                        className="textarea"
                        name="message"
                        rows={6}
                        value={values.message}
                        onChange={update('message')}
                        placeholder="نوع سنگ، متراژ مورد نیاز و توضیحات خود را بنویسید."
                      />
                      {errors.message ? <span className="error-text">{errors.message}</span> : null}
                    </div>
                  </div>

                  {serverError ? <p className="error-text">{serverError}</p> : null}

                  <button type="submit" className="btn btn-gold" disabled={sending}>
                    {sending ? <span className="spinner" aria-hidden="true" /> : <Send size={16} />}
                    {sending ? 'در حال ارسال…' : 'ارسال پیام'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
