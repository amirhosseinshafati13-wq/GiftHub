import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ShoppingCart } from 'lucide-react'
import { formatToman, stockStatus } from '../../lib/format.js'
import { useCart } from '../../context/CartContext.jsx'
import OrderModal from './OrderModal.jsx'

export default function ProductCard({ product }) {
  const [ordering, setOrdering] = useState(false)
  const { add } = useCart()
  const stock = stockStatus(product.stock_status)
  const image = product.images?.[0]

  return (
    <article className="product-card">
      <Link to={`/products/${product.slug}`} className="product-media">
        {image ? (
          <img src={image} alt={product.name} loading="lazy" />
        ) : (
          <div className="skeleton" style={{ width: '100%', height: '100%' }} />
        )}
        <div className="product-badges">
          {product.is_featured && <span className="badge badge-gold">منتخب</span>}
          <span className={`badge badge-${stock.tone}`}>{stock.label}</span>
        </div>
      </Link>

      <div className="product-body">
        <span className="product-code">{product.code}</span>
        <h3 className="product-name">
          <Link to={`/products/${product.slug}`}>{product.name}</Link>
        </h3>
        <p className="product-desc">{product.short_description}</p>
        <div className="product-price-row">
          <span className="product-price">
            {formatToman(product.price)} <small>/ {product.price_unit}</small>
          </span>
        </div>
        <div className="product-actions">
          <Link className="btn btn-outline btn-sm" to={`/products/${product.slug}`}>
            <ArrowLeft size={14} /> جزئیات
          </Link>
          <button
            type="button"
            className="btn btn-gold btn-sm"
            onClick={() => setOrdering(true)}
          >
            <ShoppingCart size={14} /> ثبت سفارش
          </button>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          style={{ fontSize: 12 }}
          onClick={() => add(product, 1)}
        >
          افزودن به سبد خرید
        </button>
      </div>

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
    </article>
  )
}
