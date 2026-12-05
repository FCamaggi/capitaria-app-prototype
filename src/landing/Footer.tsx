const REPO_URL = 'https://github.com/FCamaggi/capitaria-app-prototype'

export default function Footer() {
  return (
    <footer className="footer-section landing-wrap">
      <p className="footer-disclaimer">
        Concepto de un equipo para el Capitaria App Challenge 2026. No es un producto de Capitaria ni está afiliado a la empresa. Los CFD son productos apalancados y la mayoría de las cuentas minoristas pierde dinero.
      </p>

      <p className="footer-credits">
        Imágenes:{' '}
        <a href="https://commons.wikimedia.org/wiki/File:Antique_gold_compass_(Unsplash).jpg" target="_blank" rel="noreferrer" className="text-link">
          “Antique gold compass (Unsplash)”
        </a>{' '}
        por Barby Dalbosco barbydalbosco (CC0, vía Wikimedia Commons);{' '}
        <a href="https://commons.wikimedia.org/wiki/File:20_Mil_Pesos.jpg" target="_blank" rel="noreferrer" className="text-link">
          “20 Mil Pesos”
        </a>{' '}
        por Robert Motecinos Holda (CC0, vía Wikimedia Commons);{' '}
        <a href="https://commons.wikimedia.org/wiki/File:Mediterranean_chart_fourteenth_century2.jpg" target="_blank" rel="noreferrer" className="text-link">
          “Mediterranean chart fourteenth century2”
        </a>{' '}
        (dominio público, vía Wikimedia Commons);{' '}
        <a href="https://commons.wikimedia.org/w/index.php?curid=31951248" target="_blank" rel="noreferrer" className="text-link">
          “Lascar Santiago&apos;s skyline from the Cerro Santa Lucía (Santa Lucía Hill) (4576827447)”
        </a>{' '}
        por Jorge Láscar (CC BY 2.0, vía Wikimedia Commons).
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
