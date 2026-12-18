import { useEffect } from 'react'

/**
 * Reveals every [data-reveal] element when it scrolls into view.
 * A MutationObserver picks up elements rendered later (data arriving from the
 * API), so content that mounts after the first paint still animates in.
 */
export function useReveal(dependency) {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      document
        .querySelectorAll('[data-reveal]')
        .forEach((node) => node.classList.add('is-visible'))
      return undefined
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' },
    )

    const scan = () => {
      document
        .querySelectorAll('[data-reveal]:not(.is-visible)')
        .forEach((node) => observer.observe(node))
    }

    scan()
    const mutations = new MutationObserver(scan)
    mutations.observe(document.body, { childList: true, subtree: true })

    return () => {
      observer.disconnect()
      mutations.disconnect()
    }
  }, [dependency])
}
