import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react'
import { GALLERY_DESIGNS } from '../data/kolamData'
import { TempleDivider } from './KolamOrnament'

export default function TraditionalDesigns() {
  const [activeIdx, setActiveIdx] = useState(null)

  useEffect(() => {
    if (activeIdx === null) return

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setActiveIdx(null)
      } else if (e.key === 'ArrowRight') {
        setActiveIdx((idx) => (idx === null ? null : (idx + 1) % GALLERY_DESIGNS.length))
      } else if (e.key === 'ArrowLeft') {
        setActiveIdx((idx) =>
          idx === null ? null : (idx - 1 + GALLERY_DESIGNS.length) % GALLERY_DESIGNS.length,
        )
      }
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [activeIdx])

  const selected = activeIdx !== null ? GALLERY_DESIGNS[activeIdx] : null

  return (
    <section id="designs" className="rk-section rk-designs-section">
      <div className="container-xl">
        <div className="rk-section-header text-center mx-auto">
          <span className="rk-section-eyebrow">CURATED SEQUENCE PLATES</span>
          <h2 className="rk-section-title">Traditional Designs in Progression</h2>
          <p className="rk-section-subtitle">
            Six defining chapters captured directly from the courtyard creation—from bare
            rice-flour outline to luminous festival offering.
          </p>
          <TempleDivider className="mt-3 justify-content-center" />
        </div>

        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4 mt-2">
          {GALLERY_DESIGNS.map((item, idx) => (
            <div className="col" key={item.id}>
              <article className="rk-design-card">
                <button
                  type="button"
                  className="rk-design-media-btn"
                  onClick={() => setActiveIdx(idx)}
                  aria-label={`Inspect ${item.title} full screen`}
                >
                  <div className="rk-design-aspect">
                    <img
                      src={item.frame.src}
                      alt={`${item.title} — ${item.stage}`}
                      loading="lazy"
                      decoding="async"
                      width={1280}
                      height={720}
                      className="rk-design-img"
                    />
                  </div>
                  <span className="rk-design-zoom-badge" aria-hidden="true">
                    <Maximize2 size={14} />
                  </span>
                </button>

                <div className="rk-design-body">
                  <span className="rk-design-stage">{item.stage}</span>
                  <h3 className="rk-design-title">{item.title}</h3>
                  <p className="rk-design-desc">{item.description}</p>
                </div>
              </article>
            </div>
          ))}
        </div>
      </div>

      {selected && (
        <div
          className="rk-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          onClick={() => setActiveIdx(null)}
        >
          <div className="rk-lightbox-panel" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="rk-lightbox-close"
              onClick={() => setActiveIdx(null)}
              aria-label="Close gallery view"
            >
              <X size={20} />
            </button>

            <div className="rk-lightbox-frame">
              <img
                src={selected.frame.src}
                alt={selected.title}
                width={1280}
                height={720}
                className="rk-lightbox-img"
              />
            </div>

            <div className="rk-lightbox-meta">
              <div>
                <span className="rk-design-stage">{selected.stage}</span>
                <h3 className="rk-lightbox-title">{selected.title}</h3>
                <p className="rk-lightbox-desc">{selected.description}</p>
              </div>

              <div className="rk-lightbox-controls">
                <button
                  type="button"
                  className="rk-lightbox-nav-btn"
                  onClick={() =>
                    setActiveIdx(
                      (activeIdx - 1 + GALLERY_DESIGNS.length) % GALLERY_DESIGNS.length,
                    )
                  }
                  aria-label="Previous plate"
                >
                  <ChevronLeft size={18} />
                </button>
                <span className="rk-lightbox-count">
                  {activeIdx + 1} / {GALLERY_DESIGNS.length}
                </span>
                <button
                  type="button"
                  className="rk-lightbox-nav-btn"
                  onClick={() => setActiveIdx((activeIdx + 1) % GALLERY_DESIGNS.length)}
                  aria-label="Next plate"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
