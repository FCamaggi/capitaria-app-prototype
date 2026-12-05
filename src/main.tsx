import { StrictMode, Suspense, lazy, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './shared/tokens.css'

const Landing = lazy(() => import('./landing/Landing'))
const Prototype = lazy(() => import('./app/Prototype'))

// Hash routing keeps GitHub Pages happy: "#/app" opens the prototype, anything else is the landing.
function useRoute(): string {
  const [hash, setHash] = useState(() => window.location.hash)
  useEffect(() => {
    const onChange = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return hash.startsWith('#/app') ? 'app' : 'landing'
}

function Root() {
  const route = useRoute()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [route])
  return <Suspense fallback={null}>{route === 'app' ? <Prototype /> : <Landing />}</Suspense>
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
