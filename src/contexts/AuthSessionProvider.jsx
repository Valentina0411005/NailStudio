import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AuthSessionContext } from './authSessionContext.js'
import { authRepository } from '../services/authRepository.js'

export function AuthSessionProvider({ children }) {
  const [session, setSession] = useState({ user: null, status: 'loading', error: null })
  const sessionVersion = useRef(0)
  const updateUser = useCallback((user) => {
    sessionVersion.current += 1
    setSession({ user, status: 'ready', error: null })
  }, [])

  useEffect(() => {
    let active = true
    const requestVersion = sessionVersion.current

    authRepository.getSession()
      .then((user) => {
        if (active && requestVersion === sessionVersion.current) {
          setSession({ user, status: 'ready', error: null })
        }
      })
      .catch((error) => {
        if (active && requestVersion === sessionVersion.current) {
          setSession({ user: null, status: 'error', error })
        }
      })

    return () => {
      active = false
    }
  }, [])

  const value = useMemo(() => ({ ...session, setUser: updateUser }), [session, updateUser])
  return <AuthSessionContext.Provider value={value}>{children}</AuthSessionContext.Provider>
}
