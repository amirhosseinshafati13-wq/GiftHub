import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  BadgeCheck,
  Gem,
  Headset,
  MessageCircle,
  Phone,
  Plus,
  Quote,
  Ruler,
  Search,
  ShieldCheck,
  Star,
  Truck,
} from 'lucide-react'
import { api, queryString } from '../lib/api.js'
import { toPersianDigits } from '../lib/format.js'
import { useReveal } from '../lib/useReveal.js'
import { useSettings } from '../context/SettingsContext.jsx'
import ProductCard from '../components/storefront/ProductCard.jsx'

const FEATURES = [
  { icon: Gem, title: 'انتخاب سنگ‌های باکیفیت', text: 'هر اسلب پیش از عرضه از نظر رنگ، رگه و استحکام بررسی می‌شود.' },
  { icon: Ruler, title: 'تنوع گسترده محصولات', text: 'از مرمریت و تراورتن تا اسلب‌های خاص و سنگ‌های ساختمانی.' },
  { icon: BadgeCheck, title: 'قیمت‌گذاری شفاف', text: 'قیمت هر متر مربع بدون واسطه و با جزئیات کامل اعلام می‌شود.' },
  { icon: Headset, title: 'مشاوره تخصصی', text: 'همراهی کارشناسان در انتخاب سنگ متناسب با پروژه شما.' },
  { icon: ShieldCheck, title: 'تضمین اصالت محصولات', text: 'سنگ طبیعی با شناسنامه و مطابقت کامل با نمونه انتخابی.' },
  { icon: Truck, title: 'هماهنگی سفارش و ارسال', text: 'بسته‌بندی ایمن و هماهنگی ارسال تا محل پروژه.' },
]

const FAQ = [
  {
    q: 'چگونه می‌توانم از محصولات سفارش بدهم؟',
    a: 'در صفحه هر محصول دکمه «ثبت سفارش» را انتخاب کنید، تعداد و اطلاعات تماس خود را وارد کنید. سفارش شما در سامانه ثبت می‌شود و کارشناسان برای تأیید نهایی با شما تماس می‌گیرند.',
  },
  {
    q: 'آیا امکان مشاهده تصاویر بیشتر سنگ وجود دارد؟',
    a: 'بله؛ در صفحه جزئیات هر محصول چند تصویر از سنگ و کاربرد آن نمایش داده می‌شود. با کلیک روی تصویر، نمایش بزرگ‌تر و دقیق‌تر آن را می‌بینید.',
  },
  {
    q: 'چگونه از قیمت محصولات مطلع شوم؟',
    a: 'قیمت هر متر مربع در صفحه محصول درج شده است. برای پروژه‌های بزرگ و خرید اسلب، قیمت نهایی پس از بررسی مقدار و ابعاد اعلام می‌شود.',
  },
  {
    q: 'آیا امکان دریافت مشاوره وجود دارد؟',
    a: 'بله. از طریق فرم تماس، واتس‌اپ یا شماره تلفن مجموعه می‌توانید با کارشناسان امیران استون در ارتباط باشید.',
  },
  {
    q: 'آیا محصولات موجود هستند؟',
    a: 'وضعیت موجودی هر محصول در صفحه آن مشخص است: موجود، موجودی محدود، سفارشی یا ناموجود. برای اقلام سفارشی زمان تأمین اعلام می‌شود.',
  },
  {
    q: 'چگونه سفارش خود را پیگیری کنم؟',
    a: 'پس از ثبت سفارش، شماره سفارش را دریافت می‌کنید. با ورود به حساب کاربری، وضعیت سفارش و تغییرات آن را می‌بینید.',
  },
]

const PRICE_PRESETS = [
  { value: '', label: 'همه قیمت‌ها' },
  { value: '0-1000000', label: 'تا ۱ میلیون تومان' },
  { value: '1000000-2500000', label: '۱ تا ۲٫۵ میلیون' },
  { value: '2500000-4000000', label: '۲٫۵ تا ۴ میلیون' },
  { value: '4000000-', label: 'بیش از ۴ میلیون' },
]

export default function Home() {
  const { settings } = useSettings()
  const navigate = useNavigate()
  const [categories, setCategories] = useState([])
  const [featured, setFeatured] = useState([])
  const [projects, setProjects] = useState([])
  const [testimonials, setTestimonials] = useState([])
  const [openFaq, setOpenFaq] = useState(0)
  const [search, setSearch] = useState({ term: '', category: '', stoneType: '', price: '' })

  useReveal()

  useEffect(() => {
    let active = true
    Promise.all([
      api.get('/categories'),
      api.get('/products?featured=1&limit=8&sort=popular'),
      api.get('/projects'),
      api.get('/testimonials'),
    ])
      .then(([categoryData, productData, projectData, testimonialData]) => {
        if (!active) return
        setCategories(categoryData.categories ?? [])
        setFeatured(productData.items ?? [])
        setProjects(projectData.projects ?? [])
        setTestimonials(testimonialData.testimonials ?? [])
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const stoneTypes = useMemo(() => {
    const values = new Set(featured.map((item) => item.stone_type).filter(Boolean))
    return [...values]
  }, [featured])

  const submitSearch = (event) => {
    event.preventDefault()
    const [minPrice, maxPrice] = search.price ? search.price.split('-') : ['', '']
    navigate(
      `/products${queryString({
        search: search.term,
        category: search.category,
        stoneType: search.stoneType,
        minPrice,
        maxPrice,
      })}`,
    )
  }

  const { hero, content, about, contact, brand } = settings

  return (
    <>
      {/* ---------- hero ---------- */}
      <section className="hero">
        <div className="hero-media">
          <img src={hero.image} alt="فضای لوکس با سنگ طبیعی" />
        </div>
        <div className="container">
          <div className="hero-content">
            <span className="eyebrow fade-up">{brand.nameEn}</span>
            <h1 className="hero-title fade-up" style={{ animationDelay: '0.1s' }}>
              {hero.title.split('،')[0]}،
              <br />
              <span className="gold-text">{hero.title.split('،').slice(1).join('،').trim()}</span>
            </h1>
            <p className="hero-sub fade-up" style={{ animationDelay: '0.2s' }}>
              {hero.subtitle}
            </p>
            <div className="hero-actions fade-up" style={{ animationDelay: '0.3s' }}>
              <Link className="btn btn-gold" to="/products">
                <ArrowLeft size={16} /> {hero.primaryCta}
              </Link>
              <Link className="btn btn-outline" to="/contact">
                {hero.secondaryCta}
              </Link>
            </div>
          </div>
        </div>
        <div className="hero-scroll" aria-hidden="true">
          <span />
          اسکرول
        </div>
      </section>

      {/* ---------- search ---------- */}
      <div className="container hero-search">
        <form className="search-panel" onSubmit={submitSearch} data-reveal>
          <div className="search-main" style={{ position: 'relative' }}>
            <Search
              size={17}
              color="var(--gold)"
              style={{ position: 'absolute', insetInlineStart: 14, top: 15 }}
            />
            <input
              className="input"
              style={{ paddingInlineStart: 42 }}
              placeholder="جستجو در محصولات، کد سنگ یا رنگ..."
              value={search.term}
              onChange={(event) => setSearch({ ...search, term: event.target.value })}
            />
          </div>
          <select
            className="select"
            value={search.category}
            onChange={(event) => setSearch({ ...search, category: event.target.value })}
            aria-label="دسته‌بندی"
          >
            <option value="">دسته‌بندی</option>
            {categories.map((category) => (
              <option key={category.id} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
          <select
            className="select"
            value={search.stoneType}
            onChange={(event) => setSearch({ ...search, stoneType: event.target.value })}
            aria-label="نوع سنگ"
          >
            <option value="">نوع سنگ</option>
            {stoneTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          <select
            className="select"
            value={search.price}
            onChange={(event) => setSearch({ ...search, price: event.target.value })}
            aria-label="قیمت"
          >
            {PRICE_PRESETS.map((preset) => (
              <option key={preset.value} value={preset.value}>
                {preset.label}
              </option>
            ))}
          </select>
          <button type="submit" className="btn btn-gold">
            <Search size={16} /> جستجوی محصولات
          </button>
        </form>
      </div>

      {/* ---------- categories ---------- */}
      <section className="section">
        <div className="container">
          <div className="section-head" data-reveal>
            <span className="eyebrow">مجموعه سنگ‌ها</span>
            <h2>{content.categoriesTitle}</h2>
            <p>{content.categoriesSubtitle}</p>
          </div>
          <div className="category-grid">
            {categories.map((category, index) => (
              <Link
                key={category.id}
                to={`/categories/${category.slug}`}
                className="category-tile"
                data-reveal
                style={{ transitionDelay: `${index * 40}ms` }}
              >
                <img src={category.image_url} alt={category.name} loading="lazy" />
                <div className="category-overlay">
                  <span className="category-name">{category.name}</span>
                  <span className="category-meta">
                    {toPersianDigits(category.product_count)} محصول
                  </span>
                  <span className="category-cta">
                    مشاهده محصولات <ArrowLeft size={13} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- featured products ---------- */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="between" style={{ marginBottom: 32, flexWrap: 'wrap' }} data-reveal>
            <div>
              <span className="eyebrow">انتخاب سردبیر</span>
              <h2 style={{ fontSize: 'clamp(24px, 3vw, 34px)', marginTop: 8 }}>
                سنگ‌های منتخب امیران
              </h2>
            </div>
            <Link className="btn btn-outline btn-sm" to="/products">
              مشاهده همه محصولات <ArrowLeft size={14} />
            </Link>
          </div>
          <div className="product-grid">
            {featured.length === 0
              ? Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="skeleton" style={{ height: 380 }} />
                ))
              : featured.map((product, index) => (
                  <div key={product.id} data-reveal style={{ transitionDelay: `${index * 50}ms` }}>
                    <ProductCard product={product} />
                  </div>
                ))}
          </div>
        </div>
      </section>

      {/* ---------- projects ---------- */}
      <section className="section" style={{ background: 'linear-gradient(#0a0a0a, #080808)' }}>
        <div className="container">
          <div className="section-head" data-reveal>
            <span className="eyebrow">پروژه‌ها</span>
            <h2>{content.projectsTitle}</h2>
            <p>{content.projectsSubtitle}</p>
          </div>
          <div className="project-grid">
            {projects.slice(0, 5).map((project, index) => (
              <Link
                key={project.id}
                to="/projects"
                className="project-card"
                data-reveal
                style={{ transitionDelay: `${index * 60}ms` }}
              >
                <img src={project.image_url} alt={project.title} loading="lazy" />
                <div className="project-overlay">
                  <span className="project-sub">{project.subtitle}</span>
                  <span className="project-title">{project.title}</span>
                </div>
              </Link>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 32 }}>
            <Link className="btn btn-gold" to="/projects">
              مشاهده پروژه‌ها <ArrowLeft size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- why ---------- */}
      <section className="section">
        <div className="container">
          <div className="section-head" data-reveal>
            <span className="eyebrow">چرا امیران استون؟</span>
            <h2>{content.whyTitle}</h2>
          </div>
          <div className="feature-grid" data-reveal>
            {FEATURES.map((feature) => {
              const Icon = feature.icon
              return (
                <div key={feature.title} className="feature-item">
                  <span className="feature-icon">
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
        </div>
      </section>

      {/* ---------- about ---------- */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container about-split" data-reveal>
          <div className="about-media">
            <img src={about.image} alt="نمایشگاه سنگ امیران استون" loading="lazy" />
          </div>
          <div>
            <span className="eyebrow">درباره ما</span>
            <h2 style={{ fontSize: 'clamp(24px, 3vw, 34px)', margin: '10px 0 16px' }}>
              {about.title}
            </h2>
            <p className="muted" style={{ lineHeight: 2 }}>
              {about.body}
            </p>
            <div className="about-stats">
              {(about.stats ?? []).map((stat) => (
                <div key={stat.label} className="about-stat">
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </div>
              ))}
            </div>
            <Link className="btn btn-outline" to="/about" style={{ marginTop: 24 }}>
              بیشتر بدانید <ArrowLeft size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- testimonials ---------- */}
      {testimonials.length > 0 && (
        <section className="section" style={{ background: '#0a0a0a' }}>
          <div className="container">
            <div className="section-head" data-reveal>
              <span className="eyebrow">نظرات مشتریان</span>
              <h2>{content.testimonialsTitle}</h2>
            </div>
            <div className="testimonial-grid">
              {testimonials.map((item, index) => (
                <article
                  key={item.id}
                  className="testimonial-card"
                  data-reveal
                  style={{ transitionDelay: `${index * 60}ms` }}
                >
                  <Quote size={22} color="var(--gold)" />
                  <div className="stars">
                    {Array.from({ length: item.rating }).map((_, star) => (
                      <Star key={star} size={14} fill="currentColor" />
                    ))}
                  </div>
                  <p className="testimonial-text">{item.content}</p>
                  <div className="testimonial-person">
                    {item.avatar_url ? (
                      <img className="avatar" src={item.avatar_url} alt={item.customer_name} />
                    ) : (
                      <span className="avatar">{item.customer_name.slice(0, 1)}</span>
                    )}
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600 }}>{item.customer_name}</div>
                      <div className="muted" style={{ fontSize: 11 }}>
                        مشتری امیران استون
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------- faq ---------- */}
      <section className="section">
        <div className="container">
          <div className="section-head" data-reveal>
            <span className="eyebrow">پرسش‌های متداول</span>
            <h2>پاسخ به پرسش‌های شما</h2>
          </div>
          <div className="faq-list" data-reveal>
            {FAQ.map((item, index) => (
              <div key={item.q} className={`faq-item${openFaq === index ? ' open' : ''}`}>
                <button
                  type="button"
                  className="faq-question"
                  onClick={() => setOpenFaq(openFaq === index ? -1 : index)}
                  aria-expanded={openFaq === index}
                >
                  {item.q}
                  <Plus size={18} className="faq-icon" />
                </button>
                {openFaq === index && <p className="faq-answer">{item.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- contact band ---------- */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div
            className="panel"
            data-reveal
            style={{
              display: 'grid',
              gap: 24,
              padding: '40px 32px',
              background:
                'radial-gradient(circle at 90% 10%, rgba(201,164,76,.16), transparent 55%), linear-gradient(160deg, #161616, #0b0b0b)',
              borderColor: 'var(--line)',
            }}
          >
            <div style={{ display: 'grid', gap: 10, justifyItems: 'center', textAlign: 'center' }}>
              <h2 style={{ fontSize: 'clamp(22px, 2.8vw, 32px)' }}>{content.contactTitle}</h2>
              <p className="muted" style={{ maxWidth: 560, fontSize: 14 }}>
                برای دریافت مشاوره، بازدید از نمایشگاه یا استعلام قیمت پروژه، با کارشناسان ما در
                ارتباط باشید.
              </p>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: 12,
              }}
            >
              <a className="contact-line" href={`tel:${contact.phone}`}>
                <Phone size={18} />
                <div>
                  <strong>تماس تلفنی</strong>
                  <span dir="ltr">{contact.phone}</span>
                </div>
              </a>
              <a
                className="contact-line"
                href={`https://wa.me/${contact.whatsapp}`}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle size={18} />
                <div>
                  <strong>واتس‌اپ</strong>
                  <span>پاسخ سریع کارشناسان</span>
                </div>
              </a>
              <Link className="contact-line" to="/contact">
                <ArrowLeft size={18} />
                <div>
                  <strong>فرم تماس</strong>
                  <span>ارسال پیام و درخواست مشاوره</span>
                </div>
              </Link>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <Link className="btn btn-gold" to="/contact">
                ارتباط با ما
              </Link>
            </div>
          </div>
        </div>
      </section>

    </>
  )
}
