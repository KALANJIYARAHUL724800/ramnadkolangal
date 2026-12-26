import { KolamEmblem } from './KolamOrnament'

export default function LoadingOverlay({ progress, isReady }) {
  const percent = Math.min(100, Math.max(0, Math.round(progress * 100)))

  return (
    <div
      className={`kolam-loader ${isReady ? 'kolam-loader--done' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading Ramnad Kolangal experience"
    >
      <div className="kolam-loader-inner">
        <div className="kolam-loader-emblem-wrap">
          <KolamEmblem size={68} className="kolam-loader-emblem" />
        </div>
        <p className="kolam-loader-kicker">South Indian Threshold Art</p>
        <h2 className="kolam-loader-title">RAMNAD KOLANGAL</h2>
        <div className="kolam-loader-bar-track" aria-hidden="true">
          <div
            className="kolam-loader-bar-fill"
            style={{ transform: `scaleX(${Math.max(0.06, progress)})` }}
          />
        </div>
        <p className="kolam-loader-percent">Preparing initial frames · {percent}%</p>
      </div>
    </div>
  )
}
