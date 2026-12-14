import { useContext } from 'react'
import { AuthSessionContext } from '../contexts/authSessionContext.js'

export function useAuthSession() {
  return useContext(AuthSessionContext)
}
