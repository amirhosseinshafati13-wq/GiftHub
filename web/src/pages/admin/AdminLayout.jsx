import { useEffect, useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Building2,
  Gem,
  LayoutDashboard,
  Layers,
  LogOut,
  MessageSquare,
  Package,
  Settings,
  ShoppingBag,
  Star,
  Users,
} from 'lucide-react'
import { api } from '../../lib/api.js'
import { useAuth } from '../../context/AuthContext.jsx'

const NAV_ITEMS = [
  { to: '/admin', label: 'داشبورد', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'محصولات', icon: Package },
  { to: '/admin/categories', label: 'دسته‌بندی‌ها', icon: Layers },
  { to: '/admin/orders', label: 'سفارش‌ها', icon: ShoppingBag },
  { to: '/admin/customers', label: 'مشتریان', icon: Users },
  { to: '/admin/messages', label: 'پیام‌ها', icon: MessageSquare },
  { to: '/admin/testimonials', label: 'نظرات مشتریان', icon: Star },
  { to: '/admin/projects', label: 'پروژه‌ها', icon: Building2 },
  { to: '/admin/settings', label: 'تنظیمات سایت', icon: Settings },
]

function pageTitle(pathname) {
  if (pathname === '/admin/products/new') return 'محصول جدید'
  const productMatch = pathname.match(/^\/admin\/products\/[^/]+$/)
  if (productMatch) return 'ویرایش محصول'
  const item = [...NAV_ITEMS]
    .sort((a, b) => b.to.length - a.to.length)
    .find((entry) => (entry.end ? pathname === entry.to : pathname.startsWith(entry.to)))
  return item?.label ?? 'پنل مدیریت'
}

export default function AdminLayout() {
  const { user, loading, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [counts, setCounts] = useState({ orders: 0, messages: 0 })

  useEffect(() => {
    let active = true
    api
      .get('/admin/stats')
      .then((data) => {
        if (!active) return
        const counters = data?.counters ?? {}
        setCounts({
          orders: Number(counters.new_orders) || 0,
          messages: Number(counters.unread_messages) || 0,
        })
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <span className="spinner" style={{ width: 34, height: 34 }} />
      </div>
    )
  }

  if (!user || user.role !== 'admin') {
    return <Navigate to="/admin/login" replace />
  }

  async function handleLogout() {
    try {
      await logout()
    } catch {
      /* ignore */
    }
    navigate('/admin/login', { replace: true })
  }

  const title = pageTitle(location.pathname)
  const initial = (user.name || '?').trim().charAt(0) || '؟'

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span className="stat-icon">
            <Gem size={18} />
          </span>
          <div>
            <div className="logo-name">امیران استون</div>
            <div className="muted" style={{ fontSize: 11 }}>
              پنل مدیریت
            </div>
          </div>
        </div>
        <nav className="admin-nav">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink to={to} key={to} end={end}>
              <Icon size={17} />
              {label}
              {to === '/admin/orders' && counts.orders > 0 && (
                <span className="nav-count">{counts.orders}</span>
              )}
              {to === '/admin/messages' && counts.messages > 0 && (
                <span className="nav-count">{counts.messages}</span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="admin-sidebar-foot">
          <span>{user.name || 'مدیر سیستم'}</span>
          <button
            type="button"
            className="btn btn-dark btn-sm"
            onClick={handleLogout}
            style={{ width: '100%' }}
          >
            <LogOut size={14} />
            خروج از حساب
          </button>
          <Link to="/">مشاهده سایت</Link>
        </div>
      </aside>
      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            <h1>{title}</h1>
            <p>به پنل مدیریت امیران استون خوش آمدید.</p>
          </div>
          <div className="admin-user">
            <span className="avatar">{initial}</span>
            <span>{user.name || 'مدیر سیستم'}</span>
          </div>
        </div>
        <Outlet />
      </main>
    </div>
  )
}
