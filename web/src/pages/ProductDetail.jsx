import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, MessageCircle, Phone, ShoppingCart, ZoomIn } from 'lucide-react'
import { api } from '../lib/api.js'
import { formatToman, stockStatus } from '../lib/format.js'
import { useReveal } from '../lib/useReveal.js'
import { useCart } from '../context/CartContext.jsx'
import { useSettings } from '../context/SettingsContext.jsx'
import OrderModal from '../components/storefront/OrderModal.jsx'
import ProductCard from '../components/storefront/ProductCard.jsx'

export default function ProductDetail() {
  const { slug } = useParams()
  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [active, setActive] = useState(0)
  const [lightbox, setLightbox] = useState(false)
  const [ordering, setOrdering] = useState(false)
  const { add } = useCart()
  const { settings } = useSettings()

  useReveal(product?.id)

  useEffect(() => {
    let alive = true
    setLoading(true)
    setError('')
    setActive(0)
    api
      .get(`/products/${slug}`)
      .then((data) => {
        if (!alive) return
        setProduct(data.product)
        setRelated(data.related ?? [])
        document.title = `${data.product.name} | امیران استون`
      })
      .catch((requestError) => alive && setError(requestError.message))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [slug])

  if (loading) {
    return (
      <section className="section" style={{ paddingTop: 140 }}>
        <div className="container product-detail">
          <div className="skeleton" style={{ aspectRatio: '4 / 3' }} />
          <div className="stack">
            <div className="skeleton" style={{ height: 32, width: '60%' }} />
            <div className="skeleton" style={{ height: 18, width: '40%' }} />
            <div className="skeleton" style={{ height: 120 }} />
            <div className="skeleton" style={{ height: 46, width: '50%' }} />
          </div>
        </div>
      </section>
    )
  }

  if (error || !product) {
    return (
      <section className="section" style={{ paddingTop: 160 }}>
        <div className="container">
          <div className="empty-state">
            <p>{error || 'محصول مورد نظر یافت نشد.'}</p>
            <Link className="btn btn-gold btn-sm" to="/products">
              بازگشت به محصولات
            </Link>
          </div>
        </div>
      </section>
    )
  }

  const stock = stockStatus(product.stock_status)
  const images = product.images?.length ? product.images : ['/images/marble-white.jpg']
  const specs = [
    ['کد محصول', product.code],
    ['دسته‌بندی', product.category_name],
    ['نوع سنگ', product.stone_type],
    ['رنگ', product.color],
    ['ابعاد', product.dimensions],
    ['ضخامت', product.thickness],
    ['نوع فرآوری', product.finish],
    ['کاربرد', product.application],
    ...(product.specifications ?? []).map((row) => [row.label, row.value]),
  ].filter(([, value]) => value)

  return (
    <>
      <section className="page-hero" style={{ paddingBottom: 32 }}>
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">صفحه اصلی</Link>
            <span>/</span>
            <Link to="/products">محصولات</Link>
            <span>/</span>
            {product.category_slug && (
              <>
                <Link to={`/categories/${product.category_slug}`}>{product.category_name}</Link>
                <span>/</span>
              </>
            )}
            <span>{product.name}</span>
          </div>
          <h1>{product.name}</h1>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 40 }}>
        <div className="container">
          <div className="product-detail">
            <div>
              <div className="gallery-main" onClick={() => setLightbox(true)}>
                <img src={images[active]} alt={product.name} />
                <span
                  className="badge badge-gold"
                  style={{ position: 'absolute', insetBlockEnd: 12, insetInlineStart: 12 }}
                >
                  <ZoomIn size={13} /> بزرگ‌نمایی
                </span>
              </div>
              {images.length > 1 && (
                <div className="gallery-thumbs">
                  {images.map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      type="button"
                      className={`gallery-thumb${active === index ? ' active' : ''}`}
                      onClick={() => setActive(index)}
                      aria-label={`تصویر ${index + 1}`}
                    >
                      <img src={image} alt="" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="stack" style={{ gap: 20 }}>
              <div className="row" style={{ gap: 8 }}>
                <span className="badge badge-gold">{product.code}</span>
                <span className={`badge badge-${stock.tone}`}>{stock.label}</span>
                {product.is_featured && <span className="badge badge-info">پیشنهاد امیران</span>}
              </div>

              <h2 style={{ fontSize: 'clamp(22px, 2.6vw, 30px)' }}>{product.name}</h2>
              <p className="muted" style={{ fontSize: 14, lineHeight: 2 }}>
                {product.short_description}
              </p>

              <div className="price-box">
                <div>
                  <div className="muted" style={{ fontSize: 12 }}>
                    قیمت هر {product.price_unit}
                  </div>
                  <strong>{formatToman(product.price)}</strong>
                </div>
                <div className="muted" style={{ fontSize: 12, textAlign: 'left' }}>
                  {product.stock_status === 'in_stock' || product.stock_status === 'low_stock'
                    ? `موجودی: ${product.stock_quantity} ${product.price_unit}`
                    : 'تأمین بر اساس سفارش'}
                </div>
              </div>

              <div className="row" style={{ gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-gold"
                  style={{ flex: '1 1 180px' }}
                  onClick={() => setOrdering(true)}
                >
                  <ShoppingCart size={16} /> ثبت سفارش
                </button>
                <Link className="btn btn-outline" style={{ flex: '1 1 160px' }} to="/contact">
                  <Phone size={16} /> دریافت مشاوره
                </Link>
              </div>
              <button
                type="button"
                className="btn btn-dark btn-block"
                onClick={() => add(product, 1)}
              >
                افزودن به سبد خرید
              </button>

              <div className="spec-table">
                {specs.map(([label, value]) => (
                  <div key={label} className="spec-row">
                    <div>{label}</div>
                    <div>{value}</div>
                  </div>
                ))}
              </div>

              <div className="panel" style={{ padding: 20 }}>
                <h3 style={{ fontSize: 15, marginBottom: 10 }}>توضیحات محصول</h3>
                <p className="muted" style={{ fontSize: 13.5, lineHeight: 2 }}>
                  {product.description}
                </p>
              </div>

              <a
                className="contact-line"
                href={`https://wa.me/${settings.contact.whatsapp}`}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle size={18} />
                <div>
                  <strong>استعلام سریع در واتس‌اپ</strong>
                  <span>تصویر اسلب و قیمت روز را دریافت کنید</span>
                </div>
              </a>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="between" style={{ marginBottom: 24 }}>
              <h2 style={{ fontSize: 22 }}>محصولات مرتبط</h2>
              <Link className="btn btn-ghost btn-sm" to="/products">
                همه محصولات <ArrowLeft size={14} />
              </Link>
            </div>
            <div className="product-grid">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {lightbox && (
        <div className="lightbox" onClick={() => setLightbox(false)} role="dialog" aria-modal="true">
          <img src={images[active]} alt={product.name} />
        </div>
      )}

      <OrderModal
        open={ordering}
        title={`ثبت سفارش ${product.name}`}
        onClose={() => setOrdering(false)}
        lines={[
          {
            productId: product.id,
            name: product.name,
            code: product.code,
            price: Number(product.price),
            priceUnit: product.price_unit,
            quantity: 1,
          },
        ]}
      />
    </>
  )
}
