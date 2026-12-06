// Walkthrough film (video/, Remotion): every journey stage of the prototype, right after the hero.
export default function Launch() {
  return (
    <section className="launch-section" aria-labelledby="launch-title">
      <div className="launch-head" data-reveal>
        <h2 id="launch-title" className="launch-title">
          Mira Brújula en acción.
        </h2>
        <p className="launch-sub">Un recorrido de dos minutos y medio, de la cuenta de práctica al retiro.</p>
      </div>
      <div className="launch-frame" data-reveal>
        <video
          className="launch-video"
          controls
          playsInline
          preload="none"
          poster="./landing/launch-poster.jpg"
          aria-label="Recorrido por Brújula, 2 minutos y 34 segundos, con música"
        >
          <source src="./landing/launch.mp4" type="video/mp4" />
        </video>
      </div>
    </section>
  )
}
