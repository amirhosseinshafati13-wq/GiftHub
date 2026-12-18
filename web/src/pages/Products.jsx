import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Filter, Search, SlidersHorizontal, X } from 'lucide-react'
import { api, queryString } from '../lib/api.js'
import { toPersianDigits } from '../lib/format.js'
import { useReveal } from '../lib/useReveal.js'
import ProductCard from '../components/storefront/ProductCard.jsx'

const SORTS = [
  { value: 'newest', label: 'جدیدترین' },
  { value: 'price-asc', label: 'ارزان‌ترین' },
  { value: 'price-desc', label: 'گران‌ترین' },
  { value: 'popular', label: 'محبوب‌ترین' },
]

const PRICES = [
  { label: 'همه قیمت‌ها', min: '', max: '' },
  { label: 'تا ۱ میلیون', min: '', max: '1000000' },
  { label: '۱ تا ۲٫۵ میلیون', min: '1000000', max: '2500000' },
  { label: '۲٫۵ تا ۴ میلیون', min: '2500000', max: '4000000' },
  { label: 'بیش از ۴ میلیون', min: '4000000', max: '' },
]

export default function Products() {
  const [params, setParams] = useSearchParams()
  const { slug } = useParams()
  const [categories, setCategories] = useState([])
  const [facets, setFacets] = useState({ colors: [], stoneTypes: [], applications: [], finishes: [] })
  const [data, setData] = useState({ items: [], total: 0, pages: 1 })
  const [loading, setLoading] = useState(true)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const category = slug || params.get('category') || ''
  const search = params.get('search') || ''
  const stoneType = params.get('stoneType') || ''
  const color = params.get('color') || ''
  const application = params.get('application') || ''
  const inStock = params.get('inStock') || ''
  const minPrice = params.get('minPrice') || ''
  const maxPrice = params.get('maxPrice') || ''
  const sort = params.get('sort') || 'newest'
  const page = Number(params.get('page') || 1)

  useReveal(`${params.toString()}-${slug ?? ''}`)

  useEffect(() => {
    api.get('/categories').then((result) => setCategories(result.categories ?? [])).catch(() => {})
    api.get('/products/filters').then((result) => setFacets(result)).catch(() => {})
  }, [])

  useEffect(() => {
    let active = true
    setLoading(true)
    api
      .get(
        `/products${queryString({
          search,
          category,
          stoneType,
          color,
          application,
          inStock,
          minPrice,
          maxPrice,
          sort,
          page,
          limit: 12,
        })}`,
      )
      .then((result) => {
        if (active) setData(result)
      })
      .catch(() => {})
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [search, category, stoneType, color, application, inStock, minPrice, maxPrice, sort, page])

  const update = (patch) => {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(patch)) {
      if (value === '' || value === null || value === undefined) next.delete(key)
      else next.set(key, value)
    }
    if (!('page' in patch)) next.delete('page')
    setParams(next, { replace: true })
  }

  const activeCategory = useMemo(
    () => categories.find((item) => item.slug === category),
    [categories, category],
  )

  const activeFilterCount = [stoneType, color, application, inStock, minPrice, maxPrice].filter(
    Boolean,
  ).length

  const title = activeCategory ? activeCategory.name : 'محصولات'

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">صفحه اصلی</Link>
            <span>/</span>
            {activeCategory ? (
              <>
                <Link to="/categories">دسته‌بندی سنگ‌ها</Link>
                <span>/</span>
                <span>{activeCategory.name}</span>
              </>
            ) : (
              <span>محصولات</span>
            )}
          </div>
          <h1>{title}</h1>
          <p>
            {activeCategory?.description ||
              'مجموعه کامل سنگ‌های طبیعی امیران استون؛ با امکان جستجو، فیلتر و مقایسه بر اساس رنگ، نوع سنگ و کاربرد.'}
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container catalog">
          <aside className={`filters${filtersOpen ? ' open' : ''}`}>
            <div className="between">
              <h3 className="row" style={{ gap: 8 }}>
                <SlidersHorizontal size={15} /> فیلترها
              </h3>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() =>
                    update({
                      stoneType: '',
                      color: '',
                      application: '',
                      inStock: '',
                      minPrice: '',
                      maxPrice: '',
                    })
                  }
                >
                  حذف فیلترها
                </button>
              )}
            </div>

            <div className="filter-group">
              <h3>دسته‌بندی</h3>
              <div className="chip-row">
                <button
                  type="button"
                  className={`chip${!category ? ' active' : ''}`}
                  onClick={() => update({ category: '' })}
                >
                  همه
                </button>
                {categories.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`chip${category === item.slug ? ' active' : ''}`}
                    onClick={() => update({ category: item.slug })}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            </div>

            {facets.stoneTypes.length > 0 && (
              <div className="filter-group">
                <h3>نوع سنگ</h3>
                <div className="chip-row">
                  {facets.stoneTypes.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className={`chip${stoneType === item ? ' active' : ''}`}
                      onClick={() => update({ stoneType: stoneType === item ? '' : item })}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {facets.colors.length > 0 && (
              <div className="filter-group">
                <h3>رنگ</h3>
                <div className="chip-row">
                  {facets.colors.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className={`chip${color === item ? ' active' : ''}`}
                      onClick={() => update({ color: color === item ? '' : item })}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {facets.applications.length > 0 && (
              <div className="filter-group">
                <h3>کاربرد</h3>
                <div className="chip-row">
                  {facets.applications.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className={`chip${application === item ? ' active' : ''}`}
                      onClick={() => update({ application: application === item ? '' : item })}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="filter-group">
              <h3>محدوده قیمت</h3>
              <div className="chip-row">
                {PRICES.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    className={`chip${
                      minPrice === preset.min && maxPrice === preset.max ? ' active' : ''
                    }`}
                    onClick={() => update({ minPrice: preset.min, maxPrice: preset.max })}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="switch" style={{ marginTop: 4 }}>
              <input
                type="checkbox"
                checked={inStock === '1'}
                onChange={(event) => update({ inStock: event.target.checked ? '1' : '' })}
              />
              فقط کالاهای موجود
            </label>
          </aside>

          <div>
            <div className="catalog-toolbar">
              <div className="row" style={{ gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-dark btn-sm filters-toggle"
                  onClick={() => setFiltersOpen(!filtersOpen)}
                >
                  <Filter size={14} /> فیلترها
                </button>
                <span className="muted" style={{ fontSize: 13 }}>
                  {toPersianDigits(data.total)} محصول یافت شد
                </span>
                {search && (
                  <button
                    type="button"
                    className="chip active"
                    onClick={() => update({ search: '' })}
                  >
                    جستجو: {search} <X size={12} />
                  </button>
                )}
              </div>
              <div className="row" style={{ gap: 8 }}>
                <div style={{ position: 'relative' }}>
                  <Search
                    size={15}
                    color="var(--gold)"
                    style={{ position: 'absolute', insetInlineStart: 12, top: 12 }}
                  />
                  <input
                    className="input catalog-search-input"
                    style={{ paddingInlineStart: 36 }}
                    placeholder="جستجو..."
                    defaultValue={search}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') update({ search: event.currentTarget.value })
                    }}
                  />
                </div>
                <select
                  className="select catalog-sort"
                  value={sort}
                  onChange={(event) => update({ sort: event.target.value })}
                >
                  {SORTS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {loading ? (
              <div className="product-grid">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div key={index} className="skeleton" style={{ height: 380 }} />
                ))}
              </div>
            ) : data.items.length === 0 ? (
              <div className="empty-state">
                <Search size={28} color="var(--gold)" />
                <p>محصولی با این مشخصات پیدا نشد.</p>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setParams(new URLSearchParams(), { replace: true })}
                >
                  نمایش همه محصولات
                </button>
              </div>
            ) : (
              <div className="product-grid">
                {data.items.map((product, index) => (
                  <div key={product.id} data-reveal style={{ transitionDelay: `${index * 30}ms` }}>
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            )}

            {data.pages > 1 && (
              <div className="pagination">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => update({ page: page - 1 })}
                  aria-label="صفحه قبل"
                >
                  <ChevronRight size={16} />
                </button>
                {Array.from({ length: data.pages }).map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    className={page === index + 1 ? 'active' : ''}
                    onClick={() => update({ page: index + 1 })}
                  >
                    {toPersianDigits(index + 1)}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={page >= data.pages}
                  onClick={() => update({ page: page + 1 })}
                  aria-label="صفحه بعد"
                >
                  <ChevronLeft size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
