import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowRight, Plus, Save, X } from 'lucide-react'
import { api } from '../../lib/api.js'
import ImageManager from '../../components/admin/ImageManager.jsx'

const EMPTY_FORM = {
  name: '',
  code: '',
  categoryId: '',
  stoneType: '',
  color: '',
  price: '',
  priceUnit: 'متر مربع',
  dimensions: '',
  thickness: '',
  finish: '',
  application: '',
  stockStatus: 'in_stock',
  stockQuantity: 0,
  shortDescription: '',
  description: '',
  specifications: [],
  isFeatured: false,
  isPublished: true,
  images: [],
}

const STOCK_OPTIONS = [
  { value: 'in_stock', label: 'موجود' },
  { value: 'low_stock', label: 'موجودی محدود' },
  { value: 'on_order', label: 'سفارشی' },
  { value: 'out_of_stock', label: 'ناموجود' },
]

export default function ProductEditor() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()

  const [form, setForm] = useState(EMPTY_FORM)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const requests = [api.get('/admin/categories')]
        if (isEdit) requests.push(api.get(`/admin/products/${id}`))
        const [categoriesData, productData] = await Promise.all(requests)
        if (!active) return
        setCategories(categoriesData?.categories ?? [])
        if (isEdit && productData?.product) {
          const product = productData.product
          setForm({
            name: product.name ?? '',
            code: product.code ?? '',
            categoryId: product.category_id ?? '',
            stoneType: product.stone_type ?? '',
            color: product.color ?? '',
            price: String(product.price ?? ''),
            priceUnit: product.price_unit || 'متر مربع',
            dimensions: product.dimensions ?? '',
            thickness: product.thickness ?? '',
            finish: product.finish ?? '',
            application: product.application ?? '',
            stockStatus: product.stock_status || 'in_stock',
            stockQuantity: product.stock_quantity ?? 0,
            shortDescription: product.short_description ?? '',
            description: product.description ?? '',
            specifications: Array.isArray(product.specifications)
              ? product.specifications.map((row) => ({
                  label: row?.label ?? '',
                  value: row?.value ?? '',
                }))
              : [],
            isFeatured: Boolean(product.is_featured),
            isPublished: product.is_published !== false,
            images: product.images ?? [],
          })
        }
        setError('')
      } catch (err) {
        if (active) setError(err.message)
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [id, isEdit])

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function updateSpec(index, key, value) {
    setForm((current) => ({
      ...current,
      specifications: current.specifications.map((row, i) =>
        i === index ? { ...row, [key]: value } : row,
      ),
    }))
  }

  function addSpec() {
    setForm((current) => ({
      ...current,
      specifications: [...current.specifications, { label: '', value: '' }],
    }))
  }

  function removeSpec(index) {
    setForm((current) => ({
      ...current,
      specifications: current.specifications.filter((_, i) => i !== index),
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const next = {}
    if (!form.name.trim()) next.name = 'نام محصول را وارد کنید.'
    if (!form.code.trim()) next.code = 'کد محصول را وارد کنید.'
    setFieldErrors(next)
    if (next.name || next.code) return

    setSaving(true)
    setError('')
    try {
      const payload = {
        ...form,
        price: Number(form.price) || 0,
        stockQuantity: Number(form.stockQuantity) || 0,
        categoryId: form.categoryId || null,
        specifications: form.specifications.filter((row) => row.label.trim() || row.value.trim()),
      }
      if (isEdit) {
        await api.patch(`/admin/products/${id}`, payload)
      } else {
        await api.post('/admin/products', payload)
      }
      navigate('/admin/products')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'grid', gap: 16 }}>
        <div className="skeleton" style={{ height: 220 }} />
        <div className="skeleton" style={{ height: 220 }} />
        <div className="skeleton" style={{ height: 160 }} />
      </div>
    )
  }

  return (
    <form className="admin-form" onSubmit={handleSubmit} noValidate>
      <div className="between">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate('/admin/products')}>
          <ArrowRight size={15} />
          بازگشت به محصولات
        </button>
        <button type="submit" className="btn btn-gold" disabled={saving}>
          {saving ? <span className="spinner" /> : <Save size={16} />}
          {saving ? 'در حال ذخیره…' : 'ذخیره محصول'}
        </button>
      </div>

      {error && <p className="error-text">{error}</p>}

      <section className="form-section">
        <h3>اطلاعات اصلی</h3>
        <div className="admin-form-grid">
          <div className="field">
            <label className="label" htmlFor="p-name">
              نام محصول <span className="req">*</span>
            </label>
            <input
              id="p-name"
              className="input"
              type="text"
              value={form.name}
              onChange={(event) => update('name', event.target.value)}
            />
            {fieldErrors.name && <p className="error-text">{fieldErrors.name}</p>}
          </div>
          <div className="field">
            <label className="label" htmlFor="p-code">
              کد محصول <span className="req">*</span>
            </label>
            <input
              id="p-code"
              className="input"
              type="text"
              dir="ltr"
              placeholder="MS-001"
              value={form.code}
              onChange={(event) => update('code', event.target.value)}
            />
            {fieldErrors.code && <p className="error-text">{fieldErrors.code}</p>}
          </div>
          <div className="field">
            <label className="label" htmlFor="p-category">
              دسته‌بندی
            </label>
            <select
              id="p-category"
              className="select"
              value={form.categoryId}
              onChange={(event) => update('categoryId', event.target.value)}
            >
              <option value="">بدون دسته‌بندی</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="label" htmlFor="p-stone">
              نوع سنگ
            </label>
            <input
              id="p-stone"
              className="input"
              type="text"
              placeholder="مرمریت، تراورتن…"
              value={form.stoneType}
              onChange={(event) => update('stoneType', event.target.value)}
            />
          </div>
          <div className="field">
            <label className="label" htmlFor="p-color">
              رنگ
            </label>
            <input
              id="p-color"
              className="input"
              type="text"
              value={form.color}
              onChange={(event) => update('color', event.target.value)}
            />
          </div>
          <div className="field">
            <label className="label" htmlFor="p-price">
              قیمت (تومان)
            </label>
            <input
              id="p-price"
              className="input"
              type="number"
              min="0"
              dir="ltr"
              value={form.price}
              onChange={(event) => update('price', event.target.value)}
            />
          </div>
          <div className="field">
            <label className="label" htmlFor="p-price-unit">
              واحد قیمت
            </label>
            <input
              id="p-price-unit"
              className="input"
              type="text"
              value={form.priceUnit}
              onChange={(event) => update('priceUnit', event.target.value)}
            />
          </div>
        </div>
      </section>

      <section className="form-section">
        <h3>مشخصات فنی</h3>
        <div className="admin-form-grid">
          <div className="field">
            <label className="label" htmlFor="p-dimensions">ابعاد</label>
            <input
              id="p-dimensions"
              className="input"
              type="text"
              value={form.dimensions}
              onChange={(event) => update('dimensions', event.target.value)}
            />
          </div>
          <div className="field">
            <label className="label" htmlFor="p-thickness">ضخامت</label>
            <input
              id="p-thickness"
              className="input"
              type="text"
              value={form.thickness}
              onChange={(event) => update('thickness', event.target.value)}
            />
          </div>
          <div className="field">
            <label className="label" htmlFor="p-finish">سطح پرداخت</label>
            <input
              id="p-finish"
              className="input"
              type="text"
              placeholder="براق، مات، ساب…"
              value={form.finish}
              onChange={(event) => update('finish', event.target.value)}
            />
          </div>
          <div className="field">
            <label className="label" htmlFor="p-application">کاربری</label>
            <input
              id="p-application"
              className="input"
              type="text"
              placeholder="کف، نما، دکوراتیو…"
              value={form.application}
              onChange={(event) => update('application', event.target.value)}
            />
          </div>
          <div className="field">
            <label className="label" htmlFor="p-stock-status">وضعیت موجودی</label>
            <select
              id="p-stock-status"
              className="select"
              value={form.stockStatus}
              onChange={(event) => update('stockStatus', event.target.value)}
            >
              {STOCK_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="label" htmlFor="p-stock-qty">تعداد موجودی</label>
            <input
              id="p-stock-qty"
              className="input"
              type="number"
              min="0"
              dir="ltr"
              value={form.stockQuantity}
              onChange={(event) => update('stockQuantity', event.target.value)}
            />
          </div>
        </div>
      </section>

      <section className="form-section">
        <h3>توضیحات</h3>
        <div className="field span-2">
          <label className="label" htmlFor="p-short">توضیح کوتاه</label>
          <textarea
            id="p-short"
            className="textarea"
            rows={2}
            style={{ minHeight: 80 }}
            value={form.shortDescription}
            onChange={(event) => update('shortDescription', event.target.value)}
          />
        </div>
        <div className="field span-2">
          <label className="label" htmlFor="p-desc">توضیح کامل</label>
          <textarea
            id="p-desc"
            className="textarea"
            value={form.description}
            onChange={(event) => update('description', event.target.value)}
          />
        </div>
      </section>

      <section className="form-section">
        <h3>جدول مشخصات (اختیاری)</h3>
        {form.specifications.map((row, index) => (
          <div className="admin-form-grid" key={index} style={{ gridTemplateColumns: '1fr 1fr auto', alignItems: 'end' }}>
            <div className="field">
              {index === 0 && <label className="label">عنوان</label>}
              <input
                className="input"
                type="text"
                placeholder="مثلاً: معدن"
                value={row.label}
                onChange={(event) => updateSpec(index, 'label', event.target.value)}
              />
            </div>
            <div className="field">
              {index === 0 && <label className="label">مقدار</label>}
              <input
                className="input"
                type="text"
                placeholder="مثلاً: ایران"
                value={row.value}
                onChange={(event) => updateSpec(index, 'value', event.target.value)}
              />
            </div>
            <button
              type="button"
              className="icon-btn danger"
              title="حذف ردیف"
              style={{ width: 38, height: 38, marginBottom: 4 }}
              onClick={() => removeSpec(index)}
            >
              <X size={15} />
            </button>
          </div>
        ))}
        <button type="button" className="btn btn-outline btn-sm" onClick={addSpec}>
          <Plus size={15} />
          افزودن ردیف مشخصات
        </button>
      </section>

      <section className="form-section">
        <h3>تصاویر و انتشار</h3>
        <ImageManager images={form.images} onChange={(images) => update('images', images)} />
        <div className="row" style={{ gap: 26, flexWrap: 'wrap' }}>
          <label className="switch">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(event) => update('isFeatured', event.target.checked)}
            />
            نمایش در محصولات ویژه
          </label>
          <label className="switch">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(event) => update('isPublished', event.target.checked)}
            />
            انتشار در سایت
          </label>
        </div>
      </section>

      <div className="between">
        <p className="hint">فیلدهای ستاره‌دار الزامی هستند.</p>
        <button type="submit" className="btn btn-gold" disabled={saving}>
          {saving ? <span className="spinner" /> : <Save size={16} />}
          {saving ? 'در حال ذخیره…' : 'ذخیره محصول'}
        </button>
      </div>
    </form>
  )
}
