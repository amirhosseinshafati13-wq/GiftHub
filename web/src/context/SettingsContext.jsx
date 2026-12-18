import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api.js'

const SettingsContext = createContext(null)

const FALLBACK = {
  brand: { name: 'امیران استون', nameEn: 'AMIRAN STONE INDUSTRIES', slogan: 'شکوه طبیعت، در قلب معماری' },
  hero: {
    image: '/images/hero.jpg',
    title: 'زیبایی ماندگار، از دل طبیعت',
    subtitle: 'انتخابی فراتر از سنگ؛ تجربه‌ای از اصالت، کیفیت و شکوه در معماری مدرن.',
    primaryCta: 'مشاهده محصولات',
    secondaryCta: 'ارتباط با ما',
  },
  about: { title: 'داستان امیران استون', body: '', image: '/images/showroom.jpg', stats: [] },
  contact: {
    phone: '',
    mobile: '',
    whatsapp: '',
    instagram: 'amiran.stone.industries',
    email: '',
    address: '',
    hours: '',
  },
  footer: { about: '', copyright: 'تمامی حقوق این وب‌سایت متعلق به امیران استون محفوظ است.' },
  content: {
    categoriesTitle: 'دنیای سنگ‌های طبیعی',
    categoriesSubtitle: '',
    projectsTitle: 'هنر سنگ در معماری',
    projectsSubtitle: '',
    whyTitle: 'اصالت طبیعت، کیفیت ماندگار',
    testimonialsTitle: 'اعتماد شما، اعتبار ماست',
    contactTitle: 'برای انتخابی ماندگار، با ما در ارتباط باشید',
  },
}

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(FALLBACK)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let active = true
    api
      .get('/settings')
      .then((data) => active && data?.settings && setSettings({ ...FALLBACK, ...data.settings }))
      .catch(() => {})
      .finally(() => active && setReady(true))
    return () => {
      active = false
    }
  }, [])

  const value = useMemo(() => ({ settings, ready, setSettings }), [settings, ready])
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export function useSettings() {
  const context = useContext(SettingsContext)
  if (!context) throw new Error('useSettings must be used inside SettingsProvider')
  return context
}
