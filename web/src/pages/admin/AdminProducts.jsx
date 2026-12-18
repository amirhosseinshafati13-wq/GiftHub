import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PackagePlus, Pencil, Search, Trash2 } from 'lucide-react'
import { api } from '../../lib/api.js'
import { formatToman, stockStatus } from '../../lib/format.js'

export default function AdminProducts() {
  const [products, setProducts] = useState(null)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState('')

  useEffect(() => {
    let active = true
    const timer = setTimeout(() => {
      const query = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : ''
      api
        .get(`/admin/products${query}`)
        .then((data) => {
          if (!active) return
          setProducts(data?.products ?? [])
          setError('')
        })
        .catch((err) => active && setError(err.message))
    }, 300)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [search])

  async function handleDelete(product) {
    if (!window.confirm(`محصول «${product.name}» حذف شود؟`)) return
    setBusyId(product.id)
    try {
      await api.del(`/admin/products/${product.id}`)
      setProducts((current) => current.filter((item) => item.id !== product.id))
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId('')
    }
  }

  return (
    <div>
      <div className="admin-toolbar">
        <div className="field" style={{ position: 'relative', flex: 1 }}>
          <Search
            size={15}
            style={{ position: 'absolute', insetInlineStart: 12, top: 12, color: '#8a8a8a' }}
          />
          <input
            className="input search-input"
            type="text"
            placeholder="جستجوی نام، کد محصول یا دسته‌بندی…"
            value={search}
            style={{ paddingInlineStart: 34 }}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <Link to="/admin/products/new" className="btn btn-gold">
          <PackagePlus size={16} />
          افزودن محصول
        </Link>
      </div>

      {error && <p className="error-text" style={{ marginBottom: 12 }}>{error}</p>}

      {products === null ? (
        <div style={{ display: 'grid', gap: 10 }}>
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="skeleton" style={{ height: 64 }} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="empty-state">
          <PackagePlus size={28} />
          <p>محصولی یافت نشد.</p>
          <Link to="/admin/products/new" className="btn btn-outline btn-sm">
            افزودن اولین محصول
          </Link>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>تصویر</th>
                <th>نام محصول</th>
                <th>کد</th>
                <th>دسته‌بندی</th>
                <th>قیمت</th>
                <th>موجودی</th>
                <th>وضعیت انتشار</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const stock = stockStatus(product.stock_status)
                return (
                  <tr key={product.id}>
                    <td>
                      {product.images?.[0] ? (
                        <img className="table-thumb" src={product.images[0]} alt={product.name} />
                      ) : (
                        <span className="table-thumb" />
                      )}
                    </td>
                    <td>
                      <div>{product.name}</div>
                      {product.is_featured ? (
                        <span className="badge badge-gold" style={{ marginTop: 4 }}>ویژه</span>
                      ) : null}
                    </td>
                    <td dir="ltr">{product.code}</td>
                    <td>{product.category_name || '—'}</td>
                    <td>{formatToman(product.price)}</td>
                    <td>
                      <span className={`badge badge-${stock.tone}`}>{stock.label}</span>
                    </td>
                    <td>
                      {product.is_published ? (
                        <span className="badge badge-success">منتشر شده</span>
                      ) : (
                        <span className="badge badge-danger">پیش‌نویس</span>
                      )}
                    </td>
                    <td>
                      <div className="row-actions">
                        <Link
                          to={`/admin/products/${product.id}`}
                          className="icon-btn"
                          title="ویرایش محصول"
                        >
                          <Pencil size={15} />
                        </Link>
                        <button
                          type="button"
                          className="icon-btn danger"
                          title="حذف محصول"
                          disabled={busyId === product.id}
                          onClick={() => handleDelete(product)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
