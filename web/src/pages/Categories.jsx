import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { api } from '../lib/api.js'
import { toPersianDigits } from '../lib/format.js'
import { useReveal } from '../lib/useReveal.js'
import { useSettings } from '../context/SettingsContext.jsx'

export default function Categories() {
  const { settings } = useSettings()
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  useReveal(categories.length)

  useEffect(() => {
    api
      .get('/categories')
      .then((data) => setCategories(data.categories ?? []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">صفحه اصلی</Link>
            <span>/</span>
            <span>دسته‌بندی سنگ‌ها</span>
          </div>
          <h1>{settings.content.categoriesTitle}</h1>
          <p>{settings.content.categoriesSubtitle}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {loading ? (
            <div className="category-grid">
              {Array.from({ length: 8 }).map((_, index) => (
                <div key={index} className="skeleton" style={{ aspectRatio: '4 / 3' }} />
              ))}
            </div>
          ) : (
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
          )}

          <div
            className="panel"
            style={{ marginTop: 48, display: 'grid', gap: 10, textAlign: 'center' }}
            data-reveal
          >
            <h2 style={{ fontSize: 20 }}>سنگ مناسب پروژه خود را پیدا نمی‌کنید؟</h2>
            <p className="muted" style={{ fontSize: 14 }}>
              کارشناسان امیران استون با بررسی نیاز پروژه، سنگ متناسب با اقلیم، کاربری و بودجه شما را
              پیشنهاد می‌دهند.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 8 }}>
              <Link className="btn btn-gold" to="/contact">
                دریافت مشاوره
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
