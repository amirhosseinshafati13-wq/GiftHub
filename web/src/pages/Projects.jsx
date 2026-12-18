import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FolderOpen, RefreshCw, TriangleAlert } from 'lucide-react'
import { api } from '../lib/api.js'
import { useSettings } from '../context/SettingsContext.jsx'
import { useReveal } from '../lib/useReveal.js'

const DEFAULT_INTRO =
  'مروری بر پروژه‌های اجراشده با سنگ‌های طبیعی امیران استون؛ از نمای ساختمان‌های مسکونی و تجاری تا فضاهای داخلی لوکس که با ظرافت سنگ و هنر دست اجرا شده‌اند.'

export default function Projects() {
  const { settings } = useSettings()
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')

    api
      .get('/projects')
      .then((data) => {
        if (!active) return
        setProjects(Array.isArray(data?.projects) ? data.projects : [])
      })
      .catch((err) => {
        if (!active) return
        setProjects([])
        setError(err?.message || 'دریافت فهرست پروژه‌ها ممکن نشد. لطفاً دوباره تلاش کنید.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [reloadKey])

  useReveal(projects.length)

  const intro = settings?.content?.projectsSubtitle || DEFAULT_INTRO

  return (
    <>
      <header className="page-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="مسیر صفحه">
            <Link to="/">صفحه اصلی</Link>
            <span>/</span>
            <span>پروژه‌ها</span>
          </nav>
          <h1>هنر سنگ در معماری</h1>
          <p>{intro}</p>
        </div>
      </header>

      <section className="section">
        <div className="container">
          {loading ? (
            <div className="project-grid" aria-busy="true" aria-label="در حال بارگذاری پروژه‌ها">
              {[0, 1, 2].map((item) => (
                <div
                  key={item}
                  className="skeleton"
                  style={{ height: item === 0 ? 360 : 260, borderRadius: 10 }}
                />
              ))}
            </div>
          ) : error ? (
            <div className="empty-state" data-reveal>
              <TriangleAlert size={34} className="gold" />
              <p>{error}</p>
              <button type="button" className="btn btn-outline" onClick={() => setReloadKey((key) => key + 1)}>
                <RefreshCw size={16} />
                تلاش دوباره
              </button>
            </div>
          ) : projects.length === 0 ? (
            <div className="empty-state" data-reveal>
              <FolderOpen size={34} className="gold" />
              <p>هنوز پروژه‌ای برای نمایش ثبت نشده است. به‌زودی نمونه‌کارهای تازه‌ای اینجا منتشر می‌شود.</p>
              <Link to="/products" className="btn btn-gold">
                مشاهده محصولات
              </Link>
            </div>
          ) : (
            <div className="project-grid">
              {projects.map((project) => (
                <article className="project-card" key={project.id} data-reveal>
                  {project.image_url ? (
                    <img src={project.image_url} alt={project.title || 'پروژه امیران استون'} loading="lazy" />
                  ) : (
                    <div
                      aria-hidden="true"
                      style={{
                        width: '100%',
                        height: '100%',
                        background: 'linear-gradient(140deg, #1d1d1d, #0d0d0d)',
                      }}
                    />
                  )}
                  <div className="project-overlay">
                    {project.title ? <h3 className="project-title">{project.title}</h3> : null}
                    {project.subtitle ? <span className="project-sub">{project.subtitle}</span> : null}
                    {project.description ? (
                      <p
                        className="muted"
                        style={{
                          fontSize: 13,
                          lineHeight: 1.9,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {project.description}
                      </p>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
