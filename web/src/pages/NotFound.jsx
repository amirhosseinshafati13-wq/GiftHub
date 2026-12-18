import { Link } from 'react-router-dom'
import { House, PackageSearch } from 'lucide-react'
import { useReveal } from '../lib/useReveal.js'

export default function NotFound() {
  useReveal(1)

  return (
    <section
      className="section"
      style={{
        minHeight: 'calc(100vh - var(--header-h))',
        display: 'grid',
        placeItems: 'center',
        paddingBlock: 'calc(var(--header-h) + 48px) 80px',
      }}
    >
      <div className="container">
        <div
          className="panel"
          data-reveal
          style={{
            maxWidth: 560,
            marginInline: 'auto',
            padding: '48px 28px',
            textAlign: 'center',
            display: 'grid',
            gap: 16,
            justifyItems: 'center',
            background: 'linear-gradient(170deg, #161616, #0b0b0b)',
            borderColor: 'var(--line)',
          }}
        >
          <h1
            className="gold-text"
            style={{ fontSize: 'clamp(64px, 12vw, 108px)', lineHeight: 1.1, letterSpacing: '0.04em' }}
          >
            ۴۰۴
          </h1>
          <h2 style={{ fontSize: 'clamp(18px, 2.4vw, 24px)' }}>صفحه‌ای که به دنبال آن بودید پیدا نشد.</h2>
          <p className="muted" style={{ fontSize: 14, maxWidth: 380 }}>
            ممکن است نشانی صفحه تغییر کرده یا حذف شده باشد. از میان گزینه‌های زیر مسیر خود را ادامه دهید.
          </p>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 12,
              justifyContent: 'center',
              marginTop: 8,
            }}
          >
            <Link to="/" className="btn btn-gold">
              <House size={16} />
              بازگشت به صفحه اصلی
            </Link>
            <Link to="/products" className="btn btn-outline">
              <PackageSearch size={16} />
              مشاهده محصولات
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
