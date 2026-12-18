import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { LogIn, Menu, Phone, Search, ShoppingBag, User, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { useCart } from '../../context/CartContext.jsx'
import { useSettings } from '../../context/SettingsContext.jsx'
import { toPersianDigits } from '../../lib/format.js'
import Logo from './Logo.jsx'

const NAV = [
  { to: '/', label: 'صفحه اصلی', end: true },
  { to: '/products', label: 'محصولات' },
  { to: '/categories', label: 'دسته‌بندی سنگ‌ها' },
  { to: '/projects', label: 'پروژه‌ها' },
  { to: '/about', label: 'درباره ما' },
  { to: '/contact', label: 'تماس با ما' },
]

export default function Header() {
  const [solid, setSolid] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [term, setTerm] = useState('')
  const { user } = useAuth()
  const { count, setOpen } = useCart()
  const { settings } = useSettings()
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
    setSearchOpen(false)
  }, [location.pathname, location.search])

  const submitSearch = (event) => {
    event.preventDefault()
    const value = term.trim()
    navigate(value ? `/products?search=${encodeURIComponent(value)}` : '/products')
    setSearchOpen(false)
  }

  return (
    <>
      <header className={`site-header${solid ? ' is-solid' : ''}`}>
        <div className="container header-inner">
          <Link to="/" aria-label="امیران استون">
            <Logo />
          </Link>

          <nav className="main-nav">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="header-icon"
              onClick={() => setSearchOpen(true)}
              aria-label="جستجو"
            >
              <Search size={18} />
            </button>
            <Link className="header-icon" to={user ? '/account' : '/login'} aria-label="حساب کاربری">
              {user ? <User size={18} /> : <LogIn size={18} />}
              <span className="hide-sm">{user ? user.name.split(' ')[0] : 'ورود / ثبت‌نام'}</span>
            </Link>
            <button type="button" className="header-icon" onClick={() => setOpen(true)} aria-label="سبد خرید">
              <ShoppingBag size={18} />
              {count > 0 && <span className="cart-count">{toPersianDigits(count)}</span>}
            </button>
            <a className="header-icon hide-sm" href={`tel:${settings.contact.mobile || settings.contact.phone}`} aria-label="تماس">
              <Phone size={18} />
            </a>
            <button
              type="button"
              className="header-icon burger"
              onClick={() => setMenuOpen(true)}
              aria-label="منو"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="mobile-nav">
          <div className="mobile-nav-head">
            <Logo />
            <button type="button" className="btn-icon" onClick={() => setMenuOpen(false)} aria-label="بستن">
              <X size={18} />
            </button>
          </div>
          {NAV.map((item) => (
            <Link key={item.to} to={item.to} onClick={() => setMenuOpen(false)}>
              {item.label}
            </Link>
          ))}
          <Link to={user ? '/account' : '/login'} onClick={() => setMenuOpen(false)}>
            {user ? 'حساب کاربری من' : 'ورود / ثبت‌نام'}
          </Link>
        </div>
      )}

      {searchOpen && (
        <div className="modal-backdrop" onClick={() => setSearchOpen(false)}>
          <form
            className="modal"
            style={{ maxWidth: 560, alignSelf: 'start', marginTop: '12vh' }}
            onClick={(event) => event.stopPropagation()}
            onSubmit={submitSearch}
          >
            <div className="modal-head">
              <h3>جستجو در محصولات</h3>
              <button type="button" className="modal-close" onClick={() => setSearchOpen(false)} aria-label="بستن">
                <X size={16} />
              </button>
            </div>
            <div className="row" style={{ gap: 8 }}>
              <input
                className="input"
                autoFocus
                placeholder="نام سنگ، کد محصول، رنگ یا کاربرد..."
                value={term}
                onChange={(event) => setTerm(event.target.value)}
              />
              <button type="submit" className="btn btn-gold">
                جستجو
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}
