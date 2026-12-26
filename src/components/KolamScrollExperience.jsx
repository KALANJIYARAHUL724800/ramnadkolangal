import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronDown, RefreshCw } from 'lucide-react'
import {
  ALL_FRAMES,
  FOLDERS,
  NATURAL_HEIGHT,
  NATURAL_WIDTH,
  TOTAL_FRAMES,
} from '../data/kolamData'
import { FrameSequenceManager } from '../engine/FrameSequenceManager'

function smoothstep(edge0, edge1, x) {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

function getFolderIndexForFrame(frameIndex) {
  for (let i = 0; i < FOLDERS.length; i += 1) {
    if (frameIndex <= FOLDERS[i].endIndex) return i
  }
  return Math.max(0, FOLDERS.length - 1)
}

export default function KolamScrollExperience({ onInitialLoadProgress, onInitialReady }) {
  const trackRef = useRef(null)
  const stageRef = useRef(null)
  const canvasRef = useRef(null)
  const heroCopyRef = useRef(null)
  const scrollCueRef = useRef(null)
  const stageBadgeRef = useRef(null)
  const progressBarRef = useRef(null)
  const frameCounterRef = useRef(null)

  const managerRef = useRef(null)
  const targetFloatRef = useRef(0)
  const currentFloatRef = useRef(0)
  const lastDrawnKeyRef = useRef('')
  const rafIdRef = useRef(0)
  const isLoopActiveRef = useRef(false)
  const activeStageRef = useRef(0)
  const canvasLogicalSizeRef = useRef({ width: 0, height: 0 })

  const [activeStageIndex, setActiveStageIndex] = useState(0)
  const [hasFatalError, setHasFatalError] = useState(false)

  const activeStage = FOLDERS[activeStageIndex] || FOLDERS[0]

  const drawFrameToCanvas = useCallback((floatIndex) => {
    const canvas = canvasRef.current
    const manager = managerRef.current
    if (!canvas || !manager || TOTAL_FRAMES === 0) return

    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) return

    const { width, height } = canvasLogicalSizeRef.current
    if (width === 0 || height === 0) return

    const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, floatIndex))
    const i0 = Math.floor(clamped)
    const i1 = Math.min(i0 + 1, TOTAL_FRAMES - 1)
    const frac = clamped - i0

    const primary = manager.getDrawable(i0)
    if (!primary) {
      if (manager.hasErrorsForAll()) {
        setHasFatalError(true)
      }
      return
    }

    const secondary = frac > 0.02 && i1 !== i0 ? manager.getDrawable(i1) : null
    const canBlend =
      secondary &&
      secondary.resolvedIndex === i1 &&
      primary.resolvedIndex === i0 &&
      frac > 0.02 &&
      frac < 0.98

    const drawKey = canBlend
      ? `${primary.resolvedIndex}-${secondary.resolvedIndex}-${Math.round(frac * 40)}`
      : `${primary.resolvedIndex}`

    if (drawKey === lastDrawnKeyRef.current) return
    lastDrawnKeyRef.current = drawKey

    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.globalAlpha = 1
    ctx.drawImage(primary.entry.resource, 0, 0, canvas.width, canvas.height)

    if (canBlend) {
      const alpha = frac * frac * (3 - 2 * frac)
      ctx.globalAlpha = alpha
      ctx.drawImage(secondary.entry.resource, 0, 0, canvas.width, canvas.height)
      ctx.globalAlpha = 1
    }
  }, [])

  const syncCanvasDimensions = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const targetWidth = Math.min(Math.round(rect.width * dpr), NATURAL_WIDTH)
    const targetHeight = Math.min(
      Math.round((targetWidth * NATURAL_HEIGHT) / NATURAL_WIDTH),
      NATURAL_HEIGHT,
    )

    if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
      canvas.width = targetWidth
      canvas.height = targetHeight
      canvasLogicalSizeRef.current = { width: targetWidth, height: targetHeight }
      lastDrawnKeyRef.current = ''
      drawFrameToCanvas(currentFloatRef.current)
    }
  }, [drawFrameToCanvas])

  const updateScrollVisuals = useCallback((rawProgress) => {
    const heroFade = 1 - smoothstep(0.0, 0.1, rawProgress)
    const cueFade = 1 - smoothstep(0.0, 0.06, rawProgress)
    const stageControlsOpacity = smoothstep(0.05, 0.13, rawProgress)

    if (heroCopyRef.current) {
      heroCopyRef.current.style.opacity = String(heroFade)
      heroCopyRef.current.style.transform = `translate3d(0, ${-rawProgress * 180}px, 0)`
      heroCopyRef.current.style.pointerEvents = heroFade < 0.15 ? 'none' : 'auto'
    }

    if (scrollCueRef.current) {
      scrollCueRef.current.style.opacity = String(cueFade)
    }

    if (stageRef.current) {
      const expand = smoothstep(0.0, 0.12, rawProgress)
      stageRef.current.style.setProperty('--creation-expand', expand.toFixed(4))
    }

    if (stageBadgeRef.current) {
      stageBadgeRef.current.style.opacity = String(stageControlsOpacity)
      stageBadgeRef.current.style.transform = `translate3d(0, ${(1 - stageControlsOpacity) * 18}px, 0)`
      stageBadgeRef.current.style.pointerEvents = stageControlsOpacity < 0.2 ? 'none' : 'auto'
    }
  }, [])

  const startLoop = useCallback(() => {
    if (isLoopActiveRef.current) return
    isLoopActiveRef.current = true

    const tick = () => {
      const target = targetFloatRef.current
      const current = currentFloatRef.current
      const diff = target - current

      if (Math.abs(diff) < 0.012) {
        currentFloatRef.current = target
        drawFrameToCanvas(target)
        isLoopActiveRef.current = false
        rafIdRef.current = 0
      } else {
        const next = current + diff * 0.22
        currentFloatRef.current = next
        drawFrameToCanvas(next)
        rafIdRef.current = requestAnimationFrame(tick)
      }

      const displayFrame = Math.round(currentFloatRef.current)
      const ratio = TOTAL_FRAMES > 1 ? currentFloatRef.current / (TOTAL_FRAMES - 1) : 0

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.02, ratio)})`
      }
      if (frameCounterRef.current) {
        const num = String(Math.min(TOTAL_FRAMES, displayFrame + 1)).padStart(2, '0')
        const totalStr = String(TOTAL_FRAMES).padStart(2, '0')
        frameCounterRef.current.textContent = `${num} / ${totalStr}`
      }

      const nextStageIdx = getFolderIndexForFrame(displayFrame)
      if (nextStageIdx !== activeStageRef.current) {
        activeStageRef.current = nextStageIdx
        setActiveStageIndex(nextStageIdx)
      }
    }

    rafIdRef.current = requestAnimationFrame(tick)
  }, [drawFrameToCanvas])

  useEffect(() => {
    const manager = new FrameSequenceManager(ALL_FRAMES, {
      initialPreloadCount: Math.min(6, TOTAL_FRAMES),
      onFrameReady: (readyIndex) => {
        const needed = Math.round(currentFloatRef.current)
        if (Math.abs(readyIndex - needed) <= 2) {
          lastDrawnKeyRef.current = ''
          drawFrameToCanvas(currentFloatRef.current)
        }
      },
    })
    managerRef.current = manager

    let cancelled = false
    manager
      .preloadInitial((ratio) => {
        if (!cancelled) onInitialLoadProgress?.(ratio)
      })
      .then(() => {
        if (cancelled) return
        syncCanvasDimensions()
        drawFrameToCanvas(0)
        onInitialReady?.()
      })

    // Lazy-load remaining folders (2 -> 3 -> 4 -> 5) once experience enters viewport
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            manager.activateLazyFolders()
          }
        }
      },
      { rootMargin: '250px 0px' },
    )

    if (trackRef.current) {
      observer.observe(trackRef.current)
    }

    return () => {
      cancelled = true
      observer.disconnect()
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current)
      isLoopActiveRef.current = false
      manager.dispose()
      managerRef.current = null
    }
  }, [drawFrameToCanvas, onInitialLoadProgress, onInitialReady, syncCanvasDimensions])

  useEffect(() => {
    const computeScrollProgress = () => {
      const track = trackRef.current
      if (!track || TOTAL_FRAMES === 0) return

      const rect = track.getBoundingClientRect()
      const scrollableDistance = Math.max(1, track.offsetHeight - window.innerHeight)
      const rawProgress = Math.min(1, Math.max(0, -rect.top / scrollableDistance))

      updateScrollVisuals(rawProgress)

      // Hero copy settles out in the first 8% while frames immediately start advancing
      // across the full journey from Frame 0 (Folder 1) through Frame 43 (Folder 5).
      const targetFrame = rawProgress * (TOTAL_FRAMES - 1)
      targetFloatRef.current = targetFrame

      const manager = managerRef.current
      if (manager) {
        if (rawProgress > 0.005) {
          manager.activateLazyFolders()
        }
        manager.setFocusIndex(Math.round(targetFrame))
      }

      startLoop()
    }

    let scrollTicking = false
    const onScroll = () => {
      if (scrollTicking) return
      scrollTicking = true
      requestAnimationFrame(() => {
        computeScrollProgress()
        scrollTicking = false
      })
    }

    const onResize = () => {
      syncCanvasDimensions()
      computeScrollProgress()
    }

    computeScrollProgress()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
    }
  }, [startLoop, syncCanvasDimensions, updateScrollVisuals])

  const scrollToStage = (folderIndex) => {
    const track = trackRef.current
    const folder = FOLDERS[folderIndex]
    if (!track || !folder || TOTAL_FRAMES <= 1) return

    const trackTop = window.scrollY + track.getBoundingClientRect().top
    const scrollableDistance = Math.max(1, track.offsetHeight - window.innerHeight)
    const targetRatio =
      folderIndex === 0 ? 0.12 : folder.startIndex / (TOTAL_FRAMES - 1) + 0.005

    window.scrollTo({
      top: trackTop + scrollableDistance * Math.min(1, targetRatio),
      behavior: 'smooth',
    })
  }

  const handleRetryLoad = () => {
    setHasFatalError(false)
    const manager = managerRef.current
    if (!manager) return
    manager.failed.clear()
    manager.retryCount.clear()
    manager.activateLazyFolders()
    manager.setFocusIndex(Math.round(currentFloatRef.current))
    lastDrawnKeyRef.current = ''
    startLoop()
  }

  return (
    <section
      id="hero"
      ref={trackRef}
      className="kolam-scroll-track"
      aria-label="Ramnad Kolangal Hero and Scroll-Controlled Rangoli Creation"
    >
      {/* Anchor marker for Creation nav link (skips hero intro directly into active drawing) */}
      <div id="experience" className="kolam-experience-anchor" aria-hidden="true" />

      <div ref={stageRef} className="kolam-sticky-stage">
        <div className="kolam-stage-pattern" aria-hidden="true" />

        <div className="kolam-stage-content container-xl">
          {/* HERO HEADER COPY (Visible at scroll top, smoothly yields to full canvas on scroll) */}
          <div ref={heroCopyRef} className="kolam-hero-copy">
            <span className="kolam-eyebrow">RAMNAD KOLANGAL · TRADITIONAL EXHIBITION</span>
            <h1 className="kolam-hero-title">
              The Art of Tradition, Created One Dot at a Time.
            </h1>
            <p className="kolam-hero-subtitle">
              Drawn at dawn on South Indian thresholds in rice flour and natural pigments,
              every Kolam unfolds as a living prayer of symmetry, hospitality, and joy.
            </p>
          </div>

          {/* CENTERPIECE SCROLL-DRIVEN CANVAS */}
          <div className="kolam-canvas-frame-outer">
            <div className="kolam-canvas-frame">
              <div className="kolam-corner-filigree kolam-corner-filigree--tl" aria-hidden="true" />
              <div className="kolam-corner-filigree kolam-corner-filigree--tr" aria-hidden="true" />
              <div className="kolam-corner-filigree kolam-corner-filigree--bl" aria-hidden="true" />
              <div className="kolam-corner-filigree kolam-corner-filigree--br" aria-hidden="true" />

              <canvas
                ref={canvasRef}
                className="kolam-sequence-canvas"
                aria-label="Scroll-controlled Rangoli and Kolam creation animation"
              />

              {hasFatalError && (
                <div className="kolam-canvas-error" role="alert">
                  <p>Unable to load animation frames. Please check your connection.</p>
                  <button type="button" className="rk-btn-gold" onClick={handleRetryLoad}>
                    <RefreshCw size={15} /> Retry Frames
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* HERO SCROLL INDICATOR */}
          <div ref={scrollCueRef} className="kolam-scroll-cue" aria-hidden="true">
            <span>Scroll slowly to draw the Kolam</span>
            <ChevronDown size={18} className="kolam-scroll-chevron" />
          </div>

          {/* MINIMAL FLOATING STAGE PROGRESS INDICATOR */}
          <div ref={stageBadgeRef} className="kolam-stage-hud">
            <div className="kolam-stage-hud-top">
              <div className="kolam-stage-label-group">
                <span className="kolam-stage-pill">
                  Stage {activeStage?.stageNumber || 'I'}
                </span>
                <span className="kolam-stage-name">{activeStage?.title}</span>
              </div>
              <span ref={frameCounterRef} className="kolam-frame-counter">
                01 / {String(TOTAL_FRAMES).padStart(2, '0')}
              </span>
            </div>

            <div className="kolam-hud-track" aria-hidden="true">
              <div ref={progressBarRef} className="kolam-hud-fill" />
            </div>

            <div className="kolam-stage-dots" role="tablist" aria-label="Creation stages">
              {FOLDERS.map((folder, idx) => (
                <button
                  key={folder.folder}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeStageIndex}
                  className={`kolam-stage-dot-btn ${
                    idx === activeStageIndex ? 'is-active' : idx < activeStageIndex ? 'is-done' : ''
                  }`}
                  onClick={() => scrollToStage(idx)}
                  title={`Jump to Stage ${folder.stageNumber}: ${folder.title}`}
                >
                  <span>{folder.stageNumber}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
