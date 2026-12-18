import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

/*
 * Scroll-scrubbed cinematic hero.
 *
 * The clip is never played: scroll progress only ever moves `video.currentTime`,
 * so the scene stops on the exact frame the visitor stops on and runs backwards
 * when they scroll back up. Nothing is written to React state while scrolling —
 * the video and the headline are moved directly through refs inside a single
 * requestAnimationFrame loop that stops as soon as the video has settled.
 *
 * Why the asset was re-encoded (web/public/media/hero-scrub.mp4):
 * a normal MP4 keeps one keyframe every 1–2 seconds, so every seek forces the
 * decoder to walk forward from the previous keyframe — the classic scroll-video
 * stutter. The supplied clip was re-encoded as an all-intra stream (`-g 1`,
 * every frame a keyframe), audio removed, `+faststart`, 864×480 @ 24fps
 * (≈5 MB for 8 s). Random access is then a single-frame decode.
 * Preferred characteristics for any replacement clip:
 *   - MP4 / H.264, yuv420p, `+faststart`, no audio track
 *   - a keyframe on every frame (`-g 1`), or at least every 2–4 frames
 *   - modest resolution (≤1280px wide) and bitrate; 24–30fps is plenty
 *   - 6–12 s of footage, which maps comfortably onto a 300vh scroll track
 */
const POSTER = '/media/hero-poster.jpg'
const DESKTOP_SRC = '/media/hero-scrub.mp4'
const MOBILE_SRC = '/media/hero-scrub-mobile.mp4'
const FRAME = 1 / 24 // one frame at 24fps: the smallest meaningful seek
const SMOOTHING = 0.22 // interpolation per 60fps frame — responsive, not laggy
const TEXT_FADE = 0.3 // share of the track over which the headline fades away

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const isSmallScreen = () =>
  typeof window !== 'undefined' && window.matchMedia('(max-width: 640px)').matches

export default function HeroCinema({ hero, brand }) {
  const [reduced, setReduced] = useState(prefersReducedMotion)
  const [src] = useState(() => (isSmallScreen() ? MOBILE_SRC : DESKTOP_SRC))
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  const sectionRef = useRef(null)
  const videoRef = useRef(null)
  const mediaRef = useRef(null)
  const contentRef = useRef(null)
  const cueRef = useRef(null)
  const barRef = useRef(null)
  const readyRef = useRef(false)

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (reduced || failed) return undefined
    const section = sectionRef.current
    const video = videoRef.current
    if (!section || !video) return undefined

    let duration = 0
    let target = 0 // scroll progress the page is asking for (0…1)
    let current = 0 // interpolated video time actually written to the element
    let written = -1
    let painted = -1
    let rafId = 0
    let running = false
    let lastTick = 0

    const readProgress = () => {
      const rect = section.getBoundingClientRect()
      const distance = rect.height - window.innerHeight
      if (distance <= 0) return rect.top < 0 ? 1 : 0
      const value = -rect.top / distance
      return value < 0 ? 0 : value > 1 ? 1 : value
    }

    const paint = (progress) => {
      const fade = Math.min(1, progress / TEXT_FADE)
      const content = contentRef.current
      if (content) {
        content.style.opacity = String(1 - fade)
        content.style.transform = `translate3d(0, ${(-40 * fade).toFixed(2)}px, 0)`
        content.style.pointerEvents = fade > 0.85 ? 'none' : ''
      }
      if (cueRef.current) cueRef.current.style.opacity = String(Math.max(0, 1 - fade * 1.8))
      if (mediaRef.current) mediaRef.current.style.transform = `scale(${(1.06 - 0.06 * progress).toFixed(4)})`
      if (barRef.current) barRef.current.style.transform = `scaleX(${progress.toFixed(4)})`
    }

    const tick = (now) => {
      const dt = lastTick ? Math.min(50, now - lastTick) : 16.7
      lastTick = now
      const isReady = readyRef.current
      const goal = duration > 0 ? target * Math.max(0, duration - FRAME) : 0

      if (isReady && duration > 0) {
        // frame-rate independent easing towards the scroll target
        current += (goal - current) * (1 - Math.pow(1 - SMOOTHING, dt / 16.67))
        if (Math.abs(goal - current) < 0.002) current = goal
        // one seek in flight at a time, and never less than half a frame
        if (!video.seeking && Math.abs(current - written) >= FRAME * 0.5) {
          written = current
          video.currentTime = current
        }
      }

      if (isReady && target !== painted) {
        painted = target
        paint(target)
      }

      const settled =
        !isReady ||
        duration <= 0 ||
        (!video.seeking && target === painted && Math.abs(goal - current) < 0.002)

      if (settled) {
        running = false
        lastTick = 0
      } else {
        rafId = requestAnimationFrame(tick)
      }
    }

    const start = () => {
      if (running) return
      running = true
      lastTick = 0
      rafId = requestAnimationFrame(tick)
    }

    const sync = () => {
      target = readProgress()
      start()
    }

    const onMetadata = () => {
      duration = Number.isFinite(video.duration) ? video.duration : 0
      target = readProgress()
      // Jump straight to the frame matching the current scroll position, so a
      // refresh in the middle of the hero does not animate from the first frame.
      current = target * Math.max(0, duration - FRAME)
      written = -1
      painted = -1
      start()
    }

    const onReady = () => {
      if (readyRef.current) return
      readyRef.current = true
      setReady(true)
      painted = -1
      sync()
    }

    const onError = () => setFailed(true)

    video.addEventListener('loadedmetadata', onMetadata)
    video.addEventListener('loadeddata', onReady)
    video.addEventListener('canplay', onReady)
    video.addEventListener('error', onError)
    window.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('resize', sync, { passive: true })

    if (video.error) onError()
    if (video.readyState >= 1) onMetadata()
    if (video.readyState >= 2) onReady()
    sync()

    return () => {
      cancelAnimationFrame(rafId)
      video.removeEventListener('loadedmetadata', onMetadata)
      video.removeEventListener('loadeddata', onReady)
      video.removeEventListener('canplay', onReady)
      video.removeEventListener('error', onError)
      window.removeEventListener('scroll', sync)
      window.removeEventListener('resize', sync)
    }
  }, [reduced, failed])

  const content = (
    <div className="hero-content" ref={contentRef}>
      <span className="eyebrow fade-up">{brand.nameEn}</span>
      <h1 className="hero-title fade-up" style={{ animationDelay: '0.1s' }}>
        {hero.title.split('،')[0]}،
        <br />
        <span className="gold-text">{hero.title.split('،').slice(1).join('،').trim()}</span>
      </h1>
      <p className="hero-sub fade-up" style={{ animationDelay: '0.2s' }}>
        {hero.subtitle}
      </p>
      <div className="hero-actions fade-up" style={{ animationDelay: '0.3s' }}>
        <Link className="btn btn-gold" to="/products">
          <ArrowLeft size={16} /> {hero.primaryCta}
        </Link>
        <Link className="btn btn-outline" to="/contact">
          {hero.secondaryCta}
        </Link>
      </div>
    </div>
  )

  // Reduced motion, or the video could not be loaded: keep a calm static hero.
  if (reduced || failed) {
    return (
      <section className="hero">
        <div className="hero-media">
          <img src={failed ? hero.image : POSTER} alt="فضای لوکس با سنگ طبیعی" />
        </div>
        <div className="container">{content}</div>
        <div className="hero-scroll" aria-hidden="true">
          <span />
          اسکرول
        </div>
      </section>
    )
  }

  return (
    <section className="hero-cinema" ref={sectionRef}>
      <div className={`hero-stage${ready ? ' is-ready' : ''}`}>
        <div className="hero-media" ref={mediaRef} aria-hidden="true">
          <img className="hero-poster" src={POSTER} alt="" />
          <video
            ref={videoRef}
            className="hero-video"
            src={src}
            poster={POSTER}
            muted
            playsInline
            preload="auto"
            tabIndex={-1}
            disablePictureInPicture
          />
        </div>
        <div className="hero-scrim" aria-hidden="true" />
        <div className="container hero-layer">{content}</div>
        <div className="hero-scroll" aria-hidden="true" ref={cueRef}>
          <span />
          اسکرول
        </div>
        <div className="hero-loader" aria-hidden="true">
          <span className="hero-loader-line" />
          آماده‌سازی تجربه
        </div>
        <div className="hero-progress" aria-hidden="true">
          <span ref={barRef} />
        </div>
      </div>
    </section>
  )
}
