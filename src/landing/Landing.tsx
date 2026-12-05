// On this page, the beginner's limit in pesos becomes the control that drives the hero.
// The live thing: type how much money you would risk and watch lots, margin, spread cost and maximum loss update.
import { useEffect } from 'react'
import './landing.css'
import Hero from './Hero'
import Versus from './Versus'
import Launch from './Launch'
import Showcase from './Showcase'
import HowItWorks from './HowItWorks'
import Features from './Features'
import Stats from './Stats'
import Proof from './Proof'
import Faq from './Faq'
import Cta from './Cta'
import Footer from './Footer'

export default function Landing() {
  useEffect(() => {
    document.documentElement.classList.add('js')

    const targets = document.querySelectorAll<HTMLElement>('[data-reveal]')
    if (!('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-in'))
      return
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in')
            io.unobserve(entry.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    )

    targets.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <main className="landing">
      <Hero />
      <Versus />
      <Launch />
      <Showcase />
      <HowItWorks />
      <Features />
      <Stats />
      <Proof />
      <Faq />
      <Cta />
      <Footer />
    </main>
  )
}
