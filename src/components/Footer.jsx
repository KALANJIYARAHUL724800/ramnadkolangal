import { KolamEmblem } from './KolamOrnament'

const CURRENT_YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="rk-footer">
      <div className="container-xl">
        <div className="rk-footer-inner">
          <div className="rk-footer-brand">
            <KolamEmblem size={34} className="rk-footer-emblem" />
            <div>
              <div className="rk-footer-title">RAMNAD KOLANGAL</div>
              <p className="rk-footer-tagline">
                Traditional South Indian Kolam &amp; Rangoli Living Exhibition
              </p>
            </div>
          </div>

          <div className="rk-footer-links">
            <a href="#hero">Hero</a>
            <a href="#experience">Creation</a>
            <a href="#about">About Kolam</a>
            <a href="#designs">Traditional Designs</a>
            <a href="#celebration">Celebration</a>
          </div>
        </div>

        <div className="rk-footer-bottom">
          <span>Crafted in reverence for traditional South Indian threshold artistry</span>
          <span>RAMNAD KOLANGAL · {CURRENT_YEAR}</span>
        </div>
      </div>
    </footer>
  )
}
