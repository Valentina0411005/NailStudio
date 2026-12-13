import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { ErrorState } from './ErrorState.jsx'
import { LoadingState } from './LoadingState.jsx'
import { authRepository } from '../services/authRepository.js'

export function RequireCustomerSession({ children }) {
  const location = useLocation()
  const [sessionState, setSessionState] = useState({ status: 'loading', user: null, error: null })

  useEffect(() => {
    let active = true
    authRepository.getSession()
      .then((user) => {
        if (active) setSessionState({ status: 'ready', user, error: null })
      })
      .catch((error) => {
        if (active) setSessionState({ status: 'error', user: null, error })
      })

    return () => {
      active = false
    }
  }, [])

  if (sessionState.status === 'loading') {
    return <LoadingState label="Verificando tu sesión..." />
  }

  if (sessionState.status === 'error') {
    return <ErrorState error={sessionState.error} />
  }

  if (!sessionState.user) {
    return <Navigate to="/account/login" replace state={{ from: location }} />
  }

  return children || <Outlet />
}
