import { useState } from 'react'
import { ShoppingBag, Trash2, X } from 'lucide-react'
import { useCart } from '../../context/CartContext.jsx'
import { formatToman, toPersianDigits } from '../../lib/format.js'
import OrderModal from './OrderModal.jsx'

export default function CartDrawer() {
  const { items, open, setOpen, updateQuantity, remove, clear, total } = useCart()
  const [ordering, setOrdering] = useState(false)

  if (!open && !ordering) return null

  return (
    <>
      {open && (
        <>
          <div className="drawer-backdrop" onClick={() => setOpen(false)} />
          <aside className="drawer" aria-label="سبد خرید">
            <div className="drawer-head">
              <div className="row" style={{ gap: 8 }}>
                <ShoppingBag size={18} color="var(--gold)" />
                <strong>سبد خرید</strong>
                <span className="muted" style={{ fontSize: 12 }}>
                  ({toPersianDigits(items.length)} قلم)
                </span>
              </div>
              <button type="button" className="btn-icon" onClick={() => setOpen(false)} aria-label="بستن">
                <X size={16} />
              </button>
            </div>

            <div className="drawer-body">
              {items.length === 0 ? (
                <div className="empty-state" style={{ border: 'none' }}>
                  <ShoppingBag size={30} color="var(--gold)" />
                  <p>سبد خرید شما خالی است.</p>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setOpen(false)}>
                    مشاهده محصولات
                  </button>
                </div>
              ) : (
                items.map((item) => (
                  <div key={item.productId} className="cart-item">
                    {item.image ? (
                      <img src={item.image} alt={item.name} />
                    ) : (
                      <div className="skeleton" style={{ width: 64, height: 64 }} />
                    )}
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600 }}>{item.name}</div>
                      <div className="muted" style={{ fontSize: 12 }}>
                        {formatToman(item.price)} / {item.priceUnit || 'متر مربع'}
                      </div>
                      <div className="row" style={{ gap: 8, marginTop: 8 }}>
                        <div className="qty">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                            aria-label="کاهش"
                          >
                            −
                          </button>
                          <span>{toPersianDigits(item.quantity)}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                            aria-label="افزایش"
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          className="icon-btn danger"
                          onClick={() => remove(item.productId)}
                          aria-label="حذف"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--gold-soft)', fontWeight: 600 }}>
                      {formatToman(item.price * item.quantity)}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="drawer-foot">
              <div className="between">
                <span className="muted" style={{ fontSize: 13 }}>
                  مبلغ برآوردی
                </span>
                <strong style={{ color: 'var(--gold-soft)' }}>{formatToman(total)}</strong>
              </div>
              <button
                type="button"
                className="btn btn-gold btn-block"
                disabled={!items.length}
                onClick={() => setOrdering(true)}
              >
                ثبت سفارش
              </button>
              <p className="hint" style={{ textAlign: 'center' }}>
                سفارش شما پس از بررسی کارشناسان تأیید می‌شود.
              </p>
            </div>
          </aside>
        </>
      )}

      <OrderModal
        open={ordering}
        title="ثبت سفارش سبد خرید"
        lines={items.map((item) => ({ ...item }))}
        onClose={() => setOrdering(false)}
        onSuccess={() => {
          clear()
          setOrdering(false)
          setOpen(false)
        }}
      />
    </>
  )
}
