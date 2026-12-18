const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹'
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩'

/** Persian/Arabic digits → latin digits, trimmed. */
export function digits(value) {
  return String(value ?? '')
    .replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)))
    .replace(/\s+/g, '')
}

export function str(value, max = 500) {
  if (value === undefined || value === null) return ''
  return String(value).trim().slice(0, max)
}

export function toInt(value, fallback = 0) {
  const n = Number.parseInt(digits(value), 10)
  return Number.isFinite(n) ? n : fallback
}

export function toNumber(value, fallback = 0) {
  const n = Number(digits(value))
  return Number.isFinite(n) ? n : fallback
}

export const MOBILE = /^09\d{9}$/

export function isMobile(value) {
  return MOBILE.test(digits(value))
}

export function slugify(value) {
  const base = String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
  return base || 'item'
}

export function orderNumber() {
  const now = new Date()
  const stamp = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('')
  const random = Math.floor(1000 + Math.random() * 9000)
  return `AS-${stamp}-${random}`
}

export function imageList(value) {
  if (!Array.isArray(value)) return []
  return value
    .map((item) => str(item, 500))
    .filter((item) => item.length > 0)
    .slice(0, 12)
}

export function specificationList(value) {
  if (!Array.isArray(value)) return []
  return value
    .map((row) => ({
      label: str(row?.label, 80),
      value: str(row?.value, 160),
    }))
    .filter((row) => row.label && row.value)
    .slice(0, 20)
}
