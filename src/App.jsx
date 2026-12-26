import { useCallback, useEffect, useState } from 'react'
import AboutKolam from './components/AboutKolam'
import FinalCelebration from './components/FinalCelebration'
import Footer from './components/Footer'
import KolamScrollExperience from './components/KolamScrollExperience'
import LoadingOverlay from './components/LoadingOverlay'
import Navbar from './components/Navbar'
import TraditionalDesigns from './components/TraditionalDesigns'

export default function App() {
  const [loadProgress, setLoadProgress] = useState(0)
  const [isInitialReady, setIsInitialReady] = useState(false)
  const [showLoader, setShowLoader] = useState(true)

  const handleInitialReady = useCallback(() => {
    setLoadProgress(1)
    setIsInitialReady(true)
  }, [])

  useEffect(() => {
    if (!isInitialReady) return
    const timer = window.setTimeout(() => setShowLoader(false), 650)
    return () => window.clearTimeout(timer)
  }, [isInitialReady])

  const handleNavigate = useCallback((href) => {
    if (href === '#hero') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    if (href === '#experience') {
      const track = document.getElementById('hero')
      if (track) {
        const trackTop = window.scrollY + track.getBoundingClientRect().top
        const scrollable = Math.max(1, track.offsetHeight - window.innerHeight)
        window.scrollTo({
          top: trackTop + scrollable * 0.14,
          behavior: 'smooth',
        })
        return
      }
    }

    const target = document.querySelector(href)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [])

  return (
    <div className="rk-app">
      {showLoader && <LoadingOverlay progress={loadProgress} isReady={isInitialReady} />}
      <Navbar onNavigate={handleNavigate} />
      <main>
        <KolamScrollExperience
          onInitialLoadProgress={setLoadProgress}
          onInitialReady={handleInitialReady}
        />
        <AboutKolam />
        <TraditionalDesigns />
        <FinalCelebration />
      </main>
      <Footer />
    </div>
  )
}
