import { Link } from 'react-router-dom'
import { Instagram, Mail, MapPin, Phone } from 'lucide-react'
import { useSettings } from '../../context/SettingsContext.jsx'
import Logo from './Logo.jsx'

export default function Footer() {
  const { settings } = useSettings()
  const { contact, footer, brand } = settings

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col">
            <Logo />
            <p style={{ marginTop: 16 }}>{footer.about}</p>
            <p style={{ marginTop: 12, color: 'var(--gold-soft)', fontSize: 13 }}>«{brand.slogan}»</p>
          </div>

          <div className="footer-col">
            <h4>دسترسی سریع</h4>
            <div className="footer-links">
              <Link to="/about">درباره ما</Link>
              <Link to="/products">محصولات</Link>
              <Link to="/categories">دسته‌بندی سنگ‌ها</Link>
              <Link to="/projects">پروژه‌ها</Link>
              <Link to="/contact">تماس با ما</Link>
            </div>
          </div>

          <div className="footer-col">
            <h4>دسته‌بندی‌ها</h4>
            <div className="footer-links">
              <Link to="/categories/marble-stone">سنگ مرمریت</Link>
              <Link to="/categories/marble">سنگ مرمر</Link>
              <Link to="/categories/travertine">سنگ تراورتن</Link>
              <Link to="/categories/granite">سنگ گرانیت</Link>
              <Link to="/categories/slab">سنگ اسلب</Link>
            </div>
          </div>

          <div className="footer-col">
            <h4>اطلاعات ارتباطی</h4>
            <div className="footer-links">
              {contact.phone && (
                <a href={`tel:${contact.phone}`} className="row" style={{ gap: 8 }}>
                  <Phone size={15} /> {contact.phone}
                </a>
              )}
              {contact.email && (
                <a href={`mailto:${contact.email}`} className="row" style={{ gap: 8 }}>
                  <Mail size={15} /> {contact.email}
                </a>
              )}
              {contact.instagram && (
                <a
                  href={`https://instagram.com/${contact.instagram}`}
                  target="_blank"
                  rel="noreferrer"
                  className="row"
                  style={{ gap: 8 }}
                >
                  <Instagram size={15} /> @{contact.instagram}
                </a>
              )}
              {contact.address && (
                <span className="row" style={{ gap: 8, alignItems: 'flex-start' }}>
                  <MapPin size={15} style={{ marginTop: 6, flex: 'none' }} /> {contact.address}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>{footer.copyright}</span>
          <span>{brand.nameEn}</span>
        </div>
      </div>
    </footer>
  )
}
