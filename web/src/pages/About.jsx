import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  BadgeCheck,
  Gem,
  Headset,
  Ruler,
  ShieldCheck,
  Truck,
} from 'lucide-react'
import { useSettings } from '../context/SettingsContext.jsx'
import { useReveal } from '../lib/useReveal.js'

const FEATURES = [
  {
    icon: Gem,
    title: 'انتخاب سنگ‌های باکیفیت',
    text: 'هر سنگ پیش از ورود به انبار از نظر رنگ، رگه، یکدستی و سلامت سطح بررسی و گزینش می‌شود.',
  },
  {
    icon: Ruler,
    title: 'تنوع گسترده محصولات',
    text: 'از مرمریت و تراورتن تا گرانیت و اونیکس، در ابعاد، ضخامت و پرداخت‌های متنوع برای هر کاربری.',
  },
  {
    icon: BadgeCheck,
    title: 'قیمت‌گذاری شفاف',
    text: 'قیمت هر مترمربع بدون واسطه و بر اساس سورت واقعی سنگ اعلام می‌شود؛ بدون هزینه پنهان.',
  },
  {
    icon: Headset,
    title: 'مشاوره تخصصی',
    text: 'کارشناسان ما در انتخاب سنگ مناسب نما، کف و فضای داخلی همراه شما هستند.',
  },
  {
    icon: ShieldCheck,
    title: 'تضمین اصالت محصولات',
    text: 'تمام محصولات طبیعی و دارای ضمانت اصالت هستند و مطابق نمونه تأییدشده ارسال می‌شوند.',
  },
  {
    icon: Truck,
    title: 'هماهنگی سفارش و ارسال',
    text: 'بسته‌بندی ایمن، بارگیری تخصصی و هماهنگی ارسال به سراسر کشور زیر نظر تیم فروش.',
  },
]

const DEFAULT_BODY = [
  'امیران استون با تکیه بر سال‌ها تجربه در استخراج، فرآوری و عرضه سنگ‌های طبیعی، همراه معماران، طراحان و سازندگان است تا زیبایی طبیعت را به فضای زندگی و کار بیاورد.',
  'ما باور داریم سنگ تنها یک مصالح نیست؛ بخشی از هویت بنا است. به همین دلیل در انتخاب بلوک‌های اولیه، برش، ساب و بسته‌بندی، سخت‌گیرانه‌ترین معیارها را رعایت می‌کنیم.',
]

const FALLBACK_STATS = [
  { value: '+۲۰', label: 'سال تجربه' },
  { value: '+۴۰', label: 'نوع سنگ' },
  { value: '+۳۰۰', label: 'پروژه اجراشده' },
]

export default function About() {
  const { settings } = useSettings()
  const about = settings?.about || {}
  const paragraphs = String(about.body || '')
    .split(/\n{2,}|\r\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean)
  const bodyParagraphs = paragraphs.length ? paragraphs : DEFAULT_BODY
  const stats = Array.isArray(about.stats) && about.stats.length ? about.stats : FALLBACK_STATS
  const image = about.image || '/images/showroom.jpg'

  useReveal(settings)

  return (
    <>
      <header className="page-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="مسیر صفحه">
            <Link to="/">صفحه اصلی</Link>
            <span>/</span>
            <span>درباره ما</span>
          </nav>
          <h1>{about.title || 'داستان امیران استون'}</h1>
          <p>آشنایی با مسیر، ارزش‌ها و تخصص ما در فرآوری سنگ‌های طبیعی ایران.</p>
        </div>
      </header>

      <section className="section">
        <div className="container">
          <div className="about-split">
            <div className="about-media" data-reveal>
              <img src={image} alt={about.title || 'نمایشگاه امیران استون'} loading="lazy" />
            </div>

            <div className="stack" data-reveal style={{ gap: 18 }}>
              <span className="eyebrow">درباره امیران استون</span>
              {bodyParagraphs.map((paragraph, index) => (
                <p key={index} className={index === 0 ? undefined : 'muted'} style={{ lineHeight: 2 }}>
                  {paragraph}
                </p>
              ))}

              <div className="about-stats">
                {stats.map((stat, index) => (
                  <div className="about-stat" key={`${stat?.label ?? 'stat'}-${index}`}>
                    <strong>{stat?.value}</strong>
                    <span>{stat?.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          <div className="section-head" data-reveal>
            <h2>چرا امیران استون؟</h2>
            <p>شش دلیل روشن که انتخاب ما را به تصمیمی مطمئن و ماندگار تبدیل می‌کند.</p>
          </div>

          <div className="feature-grid">
            {FEATURES.map((feature) => {
              const Icon = feature.icon
              return (
                <div className="feature-item" key={feature.title} data-reveal>
                  <span className="feature-icon" aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <div>
                    <h3>{feature.title}</h3>
                    <p>{feature.text}</p>
                  </div>
                </div>
              )
            })}
          </div>

          <div
            data-reveal
            style={{
              display: 'flex',
              justifyContent: 'center',
              marginTop: 44,
            }}
          >
            <Link to="/contact" className="btn btn-gold">
              ارتباط با ما
              <ArrowLeft size={16} />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
