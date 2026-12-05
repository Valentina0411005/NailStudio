import { useContext } from 'react'
import { AdminRoleContext } from '../contexts/adminRoleContext.js'

export function useAdminRole() {
  const context = useContext(AdminRoleContext)
  if (!context) throw new Error('useAdminRole debe usarse dentro de AdminRoleProvider.')
  return context
}
