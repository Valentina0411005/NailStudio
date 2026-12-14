import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { StoreFooter } from '../components/StoreFooter.jsx'
import { StoreHeader } from '../components/StoreHeader.jsx'
import { AuthSessionProvider } from '../contexts/AuthSessionProvider.jsx'

export function PublicLayout() {
  const location = useLocation()

  useEffect(() => {
    if (location.hash) {
      document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    } else {
      document.documentElement.scrollTop = 0
      document.body.scrollTop = 0
    }
  }, [location.hash, location.pathname])

  return (
    <AuthSessionProvider>
      <div className="page-shell">
        <StoreHeader />
        <main>
          <Outlet />
        </main>
        <StoreFooter />
      </div>
    </AuthSessionProvider>
  )
}
