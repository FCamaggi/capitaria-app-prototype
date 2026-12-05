const REPO_URL = 'https://github.com/FCamaggi/capitaria-app-prototype'

export default function Footer() {
  return (
    <footer className="footer-section landing-wrap">
      <p className="footer-disclaimer">
        Concepto de un equipo para el Capitaria App Challenge 2026. No es un producto de Capitaria ni está afiliado a la empresa. Los CFD son productos apalancados y la mayoría de las cuentas minoristas pierde dinero.
      </p>

      <div className="footer-line">
        <span>Brújula · prototipo conceptual</span>
        <nav className="footer-links" aria-label="Enlaces del pie de página">
          <a href="#/app" className="text-link">
            Abrir el prototipo
          </a>
          <a href={REPO_URL} target="_blank" rel="noreferrer" className="text-link">
            Repositorio
          </a>
        </nav>
        <span className="footer-right">2026 · Datos simulados</span>
      </div>
    </footer>
  )
}
