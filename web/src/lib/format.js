const priceFormatter = new Intl.NumberFormat('fa-IR')
const dateFormatter = new Intl.DateTimeFormat('fa-IR', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
})

export function formatPrice(value) {
  const number = Number(value) || 0
  return priceFormatter.format(number)
}

export function formatToman(value) {
  return `${formatPrice(value)} تومان`
}

export function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return dateFormatter.format(date)
}

export function formatDateTime(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return `${dateFormatter.format(date)} - ${new Intl.DateTimeFormat('fa-IR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)}`
}

export const STOCK_LABELS = {
  in_stock: { label: 'موجود', tone: 'success' },
  low_stock: { label: 'موجودی محدود', tone: 'warning' },
  on_order: { label: 'سفارشی', tone: 'info' },
  out_of_stock: { label: 'ناموجود', tone: 'danger' },
}

export const ORDER_STATUSES = [
  { value: 'new', label: 'سفارش جدید', tone: 'info' },
  { value: 'reviewing', label: 'در حال بررسی', tone: 'warning' },
  { value: 'confirmed', label: 'تأیید شده', tone: 'success' },
  { value: 'preparing', label: 'در حال آماده‌سازی', tone: 'gold' },
  { value: 'completed', label: 'تکمیل شده', tone: 'success' },
  { value: 'cancelled', label: 'لغو شده', tone: 'danger' },
]

export function orderStatus(value) {
  return ORDER_STATUSES.find((item) => item.value === value) ?? ORDER_STATUSES[0]
}

export function stockStatus(value) {
  return STOCK_LABELS[value] ?? STOCK_LABELS.in_stock
}

export function toPersianDigits(value) {
  return String(value ?? '').replace(/\d/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)])
}
