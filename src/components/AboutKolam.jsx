import { useEffect, useRef } from 'react'
import { CULTURAL_PILLARS } from '../data/kolamData'
import { KolamEmblem, TempleDivider } from './KolamOrnament'

export default function AboutKolam() {
  const sectionRef = useRef(null)

  useEffect(() => {
    const root = sectionRef.current
    if (!root) return

    const targets = root.querySelectorAll('[data-reveal]')
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed')
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.14 },
    )

    targets.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <section id="about" ref={sectionRef} className="rk-section rk-about-section">
      <div className="container-xl">
        <div className="row align-items-center g-4 g-lg-5">
          <div className="col-lg-5" data-reveal="fade">
            <div className="rk-about-medallion-card">
              <div className="rk-about-medallion-inner">
                <KolamEmblem size={96} className="rk-about-emblem" />
                <p className="rk-tamil-quote">வாசலில் கோலம், வாழ்வில் மங்களம்</p>
                <p className="rk-quote-translation">
                  “Where a Kolam graces the threshold, auspiciousness dwells within.”
                </p>
                <TempleDivider className="my-3" />
                <p className="rk-heritage-place">
                  Rooted in the coastal heartland of Ramanathapuram (Ramnad), Tamil Nadu,
                  where temple corridors and household courtyards awaken each morning to
                  hand-sifted rice-flour geometry.
                </p>
              </div>
            </div>
          </div>

          <div className="col-lg-7" data-reveal="fade">
            <span className="rk-section-eyebrow">CULTURAL HERITAGE</span>
            <h2 className="rk-section-title">
              A Sacred Geometry of Dawn, Devotion &amp; Generosity
            </h2>
            <p className="rk-lead-copy">
              More than decorative floor art, a traditional South Indian Kolam is a daily
              meditation traced by hand between thumb and forefinger. Beginning from a single
              measured dot, continuous curves weave outward in effortless symmetry before
              blossoming with festival color.
            </p>

            <div className="row g-3 mt-2">
              {CULTURAL_PILLARS.map((pillar) => (
                <div className="col-12" key={pillar.number}>
                  <article className="rk-pillar-card">
                    <div className="rk-pillar-num">{pillar.number}</div>
                    <div className="rk-pillar-content">
                      <div className="rk-pillar-header">
                        <h3 className="rk-pillar-title">{pillar.title}</h3>
                        <span className="rk-pillar-tamil">{pillar.tamil}</span>
                      </div>
                      <p className="rk-pillar-body">{pillar.body}</p>
                    </div>
                  </article>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
