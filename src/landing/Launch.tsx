// Launch film: the 20-second brag video of the prototype, right after the hero.
export default function Launch() {
  return (
    <section className="launch-section" aria-labelledby="launch-title">
      <div className="launch-head" data-reveal>
        <h2 id="launch-title" className="launch-title">
          Mira Brújula en acción.
        </h2>
        <p className="launch-sub">Veinte segundos con la app en uso.</p>
      </div>
      <div className="launch-frame" data-reveal>
        <video
          className="launch-video"
          controls
          playsInline
          preload="none"
          poster="./landing/launch-poster.jpg"
          aria-label="Video de lanzamiento de Brújula, 20 segundos, con música"
        >
          <source src="./landing/launch.mp4" type="video/mp4" />
        </video>
      </div>
    </section>
  )
}
