import { useEffect } from "react"
import { useLocation } from "react-router-dom"

// Multi-page sites should start each new page at the top. This tiny component
// watches the URL and scrolls to the top whenever the route changes.
export function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}
