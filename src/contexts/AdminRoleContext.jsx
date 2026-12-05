import { useMemo, useState } from 'react'
import { ADMIN_ROLES } from './adminRoles.js'
import { AdminRoleContext } from './adminRoleContext.js'

export function AdminRoleProvider({ children }) {
  const [role, setRole] = useState(ADMIN_ROLES.administrator)
  const value = useMemo(() => ({ role, setRole }), [role])

  return <AdminRoleContext.Provider value={value}>{children}</AdminRoleContext.Provider>
}

