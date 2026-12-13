import { useEffect, useMemo, useRef, useState } from 'react'
import { AdminRoleContext } from './adminRoleContext.js'
import { authRepository } from '../services/authRepository.js'

export function AdminRoleProvider({ children }) {
  const [session, setSession] = useState({ user: null, isLoading: true, error: null })
  const sessionRequestRef = useRef(0)

  useEffect(() => {
    let active = true
    const refreshSession = () => {
      const requestId = ++sessionRequestRef.current
      authRepository.getSession()
        .then((user) => {
          if (active && requestId === sessionRequestRef.current) {
            setSession({ user, isLoading: false, error: null })
          }
        })
        .catch((error) => {
          if (active && requestId === sessionRequestRef.current) {
            setSession({ user: null, isLoading: false, error })
          }
        })
    }
    refreshSession()
    window.addEventListener('nailstudio:session-change', refreshSession)
    return () => {
      active = false
      window.removeEventListener('nailstudio:session-change', refreshSession)
    }
  }, [])

  const role = session.user?.role || null
  const value = useMemo(() => ({
    role,
    user: session.user,
    isLoading: session.isLoading,
    error: session.error,
    logout: async () => {
      await authRepository.logout()
      sessionRequestRef.current += 1
      setSession({ user: null, isLoading: false, error: null })
    },
  }), [role, session])

  return <AdminRoleContext.Provider value={value}>{children}</AdminRoleContext.Provider>
}
