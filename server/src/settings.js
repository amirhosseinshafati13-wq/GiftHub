import { sql } from './db.js'

export const DEFAULT_SETTINGS = {
  brand: {
    name: 'امیران استون',
    nameEn: 'AMIRAN STONE INDUSTRIES',
    slogan: 'شکوه طبیعت، در قلب معماری',
  },
  hero: {
    image: '/images/hero.jpg',
    title: 'زیبایی ماندگار، از دل طبیعت',
    subtitle:
      'انتخابی فراتر از سنگ؛ تجربه‌ای از اصالت، کیفیت و شکوه در معماری مدرن.',
    primaryCta: 'مشاهده محصولات',
    secondaryCta: 'ارتباط با ما',
  },
  about: {
    title: 'داستان امیران استون',
    body:
      'امیران استون با سال‌ها تجربه در انتخاب، فرآوری و عرضه سنگ‌های طبیعی، همراه معماران و طراحان داخلی است تا فضاهایی ماندگار خلق شود. هر قطعه سنگ پیش از ورود به مجموعه، از نظر رنگ، رگه، استحکام و یکدستی بررسی می‌شود.',
    image: '/images/showroom.jpg',
    stats: [
      { value: '۱۵+', label: 'سال تجربه' },
      { value: '۸', label: 'دسته‌بندی سنگ' },
      { value: '۱۲۰+', label: 'پروژه اجراشده' },
    ],
  },
  contact: {
    phone: '۰۲۱-۲۲۹۰۴۴۵۵',
    mobile: '۰۹۱۲۲۳۴۵۶۷۸',
    whatsapp: '989122345678',
    instagram: 'amiran.stone.industries',
    email: 'info@amiranstone.com',
    address: 'تهران، بزرگراه شهید بابایی، نمایشگاه سنگ امیران استون',
    hours: 'شنبه تا پنجشنبه، ۹:۰۰ تا ۱۸:۰۰',
  },
  footer: {
    about:
      'امیران استون؛ عرضه‌کننده سنگ‌های طبیعی مرمریت، مرمر، تراورتن، گرانیت و اسلب برای پروژه‌های معماری و طراحی داخلی لوکس.',
    copyright: 'تمامی حقوق این وب‌سایت متعلق به امیران استون محفوظ است.',
  },
  content: {
    categoriesTitle: 'دنیای سنگ‌های طبیعی',
    categoriesSubtitle:
      'مجموعه‌ای منتخب از زیباترین سنگ‌های طبیعی برای خلق فضاهایی ماندگار.',
    projectsTitle: 'هنر سنگ در معماری',
    projectsSubtitle:
      'بیشتر از یک سنگ، یک تجربه؛ نگاهی به پروژه‌هایی که با سنگ‌های امیران اجرا شده‌اند.',
    whyTitle: 'اصالت طبیعت، کیفیت ماندگار',
    testimonialsTitle: 'اعتماد شما، اعتبار ماست',
    contactTitle: 'برای انتخابی ماندگار، با ما در ارتباط باشید',
  },
}

function merge(base, patch) {
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) return base
  const out = { ...base }
  for (const [key, value] of Object.entries(patch)) {
    if (value && typeof value === 'object' && !Array.isArray(value) && base[key]) {
      out[key] = { ...base[key], ...value }
    } else if (value !== undefined) {
      out[key] = value
    }
  }
  return out
}

export async function getSettings() {
  const { rows } = await sql('select data from settings where id = 1')
  return merge(DEFAULT_SETTINGS, rows[0]?.data)
}

export async function saveSettings(patch) {
  const current = await getSettings()
  const next = merge(current, patch)
  await sql(
    `insert into settings (id, data, updated_at) values (1, $1::jsonb, now())
     on conflict (id) do update set data = excluded.data, updated_at = now()`,
    [JSON.stringify(next)],
  )
  return next
}
