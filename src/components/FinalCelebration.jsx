import { useEffect, useRef } from 'react'
import { ArrowUp, Sparkles } from 'lucide-react'
import { FINAL_FRAME, TOTAL_FRAMES } from '../data/kolamData'
import { TempleDivider } from './KolamOrnament'

export default function FinalCelebration() {
  const sectionRef = useRef(null)
  const particleCanvasRef = useRef(null)

  useEffect(() => {
    const section = sectionRef.current
    const canvas = particleCanvasRef.current
    if (!section || !canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    let rafId = 0
    let isVisible = false
    let width = 0
    let height = 0

    const particleCount = window.innerWidth < 768 ? 24 : 44
    const particles = Array.from({ length: particleCount }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      radius: 1.1 + (i % 4) * 0.65,
      speedY: 0.00045 + Math.random() * 0.00075,
      driftX: (Math.random() - 0.5) * 0.00035,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.25 + Math.random() * 0.55,
    }))

    const resize = () => {
      const rect = section.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
      width = Math.max(1, Math.round(rect.width))
      height = Math.max(1, Math.round(rect.height))
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const render = (time) => {
      if (!isVisible) {
        rafId = 0
        return
      }
      ctx.clearRect(0, 0, width, height)

      for (const p of particles) {
        p.y -= p.speedY
        p.x += p.driftX + Math.sin(time * 0.0008 + p.phase) * 0.00018
        if (p.y < -0.05) {
          p.y = 1.05
          p.x = Math.random()
        }
        if (p.x < -0.05) p.x = 1.05
        if (p.x > 1.05) p.x = -0.05

        const px = p.x * width
        const py = p.y * height
        const twinkle = 0.65 + 0.35 * Math.sin(time * 0.002 + p.phase)
        const alpha = p.alpha * twinkle

        const grad = ctx.createRadialGradient(px, py, 0, px, py, p.radius * 3.4)
        grad.addColorStop(0, `rgba(255, 232, 163, ${alpha})`)
        grad.addColorStop(0.5, `rgba(226, 190, 107, ${alpha * 0.45})`)
        grad.addColorStop(1, 'rgba(226, 190, 107, 0)')

        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(px, py, p.radius * 3.4, 0, Math.PI * 2)
        ctx.fill()
      }

      rafId = requestAnimationFrame(render)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          isVisible = entry.isIntersecting
          if (isVisible && !rafId) {
            resize()
            rafId = requestAnimationFrame(render)
          }
        }
      },
      { threshold: 0.05 },
    )

    resize()
    observer.observe(section)
    window.addEventListener('resize', resize, { passive: true })

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', resize)
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [])

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <section id="celebration" ref={sectionRef} className="rk-section rk-celebration-section">
      <canvas
        ref={particleCanvasRef}
        className="rk-celebration-particles"
        aria-hidden="true"
      />
      <div className="rk-celebration-glow" aria-hidden="true" />

      <div className="container-xl position-relative">
        <div className="rk-section-header text-center mx-auto">
          <span className="rk-section-eyebrow rk-section-eyebrow--gold">
            <Sparkles size={13} className="me-1" /> FINAL CELEBRATION
          </span>
          <h2 className="rk-section-title rk-section-title--light">
            Auspicious Radiance at the Threshold
          </h2>
          <p className="rk-section-subtitle rk-section-subtitle--light">
            Completed in {TOTAL_FRAMES} sequential moments—earthen diyas alight, flower
            garlands hung, and the sacred lotus Rangoli gleaming in full festive splendor.
          </p>
          <TempleDivider className="mt-3 justify-content-center temple-divider--gold" />
        </div>

        {FINAL_FRAME && (
          <div className="rk-celebration-showcase">
            <div className="rk-celebration-frame">
              <div className="rk-celebration-aspect">
                <img
                  src={FINAL_FRAME.src}
                  alt="Completed traditional Indian Rangoli and Kolam celebration with diyas, garlands, and festive lights"
                  loading="lazy"
                  decoding="async"
                  width={1280}
                  height={720}
                  className="rk-celebration-img"
                />
              </div>
            </div>

            <div className="rk-celebration-caption">
              <p>
                Every dot joined, every petal filled—preserving centuries of South Indian
                craftsmanship at the doorway of home and temple.
              </p>
              <button
                type="button"
                className="rk-btn-gold"
                onClick={scrollToTop}
              >
                <ArrowUp size={16} /> Replay from the First Dot
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
