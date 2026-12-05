import './footer.css'

const REPO_URL = 'https://github.com/FCamaggi/capitaria-app-prototype'

export default function Footer() {
  const scrollToTop = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  }

  return (
    <footer className="footer-section landing-wrap">
      <div className="footer-top">
        <div className="footer-brand-col">
          <p className="footer-challenge">Concepto para el Capitaria App Challenge</p>
          <p className="footer-disclaimer">
            Concepto de un equipo para el Capitaria App Challenge 2026. No es un producto de Capitaria ni está afiliado a la empresa. Los CFD son productos apalancados y la mayoría de las cuentas minoristas pierde dinero.
          </p>
          <p className="footer-meta">Brújula · prototipo conceptual · 2026 · Datos simulados</p>
        </div>

        <nav className="footer-cols" aria-label="Enlaces del pie de página">
          <div className="footer-col">
            <h2 className="footer-col-title">Prototipo</h2>
            <ul className="footer-col-list">
              <li>
                <a href="#/app" className="text-link">
                  Abrir el prototipo
                </a>
              </li>
              <li>
                <a href={REPO_URL} target="_blank" rel="noreferrer" className="text-link">
                  Repositorio
                </a>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h2 className="footer-col-title">Video</h2>
            <ul className="footer-col-list">
              <li>
                <a href="#launch-title" className="text-link">
                  Mira Brújula en acción
                </a>
              </li>
              <li>
                <a href="#recorrido" className="text-link">
                  Recorrido en la app
                </a>
              </li>
            </ul>
          </div>
        </nav>
      </div>

      <div className="footer-wordmark-wrap">
        <div className="footer-wordmark" role="group" aria-label="brújula">
          <span aria-hidden="true">br</span>
          <span className="footer-u-wrap">
            <span aria-hidden="true">u</span>
            <button
              type="button"
              className="footer-top-btn"
              aria-label="Volver arriba"
              onClick={scrollToTop}
            >
              <svg className="footer-top-chevron" viewBox="0 0 116.4 217.6" aria-hidden="true">
                <polygon
                  points="57.5,0 116.4,130.1 72.9,217.6 15.4,217.6 58.8,130.1 0,0"
                  fill="#43b649"
                />
              </svg>
            </button>
          </span>
          <span aria-hidden="true">jula</span>
        </div>
      </div>
    </footer>
  )
}
