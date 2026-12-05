import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { AdminFeedback } from '../../components/admin/AdminFeedback.jsx'
import { AdminPageHeader } from '../../components/admin/AdminPageHeader.jsx'
import { Alert } from '../../components/ui/Alert.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Modal } from '../../components/ui/Modal.jsx'
import { StatusBadge } from '../../components/ui/StatusBadge.jsx'
import { useAsyncData } from '../../hooks/useAsyncData.js'
import { adminUserRepository } from '../../services/adminUserRepository.js'
import { getAdminRoleLabel, getAdminStatusVariant } from '../../utils/adminFormatters.js'

export function AdminUsersPage() {
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [actionError, setActionError] = useState('')
  const [deleteId, setDeleteId] = useState(null)
  const loadUsers = useCallback(() => adminUserRepository.getAll(), [])
  const { data: users, isLoading, error, reload } = useAsyncData(loadUsers)
  const deleteUser = (users || []).find((user) => user.id === deleteId)
  const filteredUsers = (users || []).filter((user) => {
    const matchesSearch = `${user.name} ${user.email}`.toLowerCase().includes(search.toLowerCase())
    return matchesSearch && (!roleFilter || user.role === roleFilter) && (!statusFilter || user.status === statusFilter)
  })

  async function toggleStatus(user) {
    setActionError('')
    try {
      await adminUserRepository.setStatus(user.id, user.status === 'Inactivo')
      reload()
    } catch (requestError) {
      setActionError(requestError.message)
    }
  }

  async function confirmDeleteUser() {
    setActionError('')
    try {
      const deleted = await adminUserRepository.delete(deleteId)
      if (!deleted) throw new Error('No se encontró el usuario que quieres eliminar.')
      setDeleteId(null)
      reload()
    } catch (requestError) {
      setActionError(requestError.message)
    }
  }

  return (
    <>
      <AdminPageHeader
        title="Usuarios"
        description="Gestiona los perfiles de demostración. Las contraseñas no se solicitan ni se muestran."
        action={<Link className="btn btn-brand studio-button" to="/admin/users/new">Crear usuario</Link>}
      />
      <AdminFeedback isLoading={isLoading} error={error} actionError={deleteId ? '' : actionError}>
        <div className="admin-filter-bar">
          <div className="admin-filter-field">
            <label htmlFor="user-search">Buscar</label>
            <input id="user-search" className="form-control" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Nombre o correo" />
          </div>
          <div className="admin-filter-field">
            <label htmlFor="user-role-filter">Rol</label>
            <select id="user-role-filter" className="form-select" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}>
              <option value="">Todos los roles</option>
              <option value="administrator">Administrador</option>
              <option value="seller">Vendedor</option>
              <option value="customer">Cliente</option>
            </select>
          </div>
          <div className="admin-filter-field">
            <label htmlFor="user-status-filter">Estado</label>
            <select id="user-status-filter" className="form-select" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="">Todos los estados</option>
              <option value="Activo">Activo</option>
              <option value="Inactivo">Inactivo</option>
            </select>
          </div>
        </div>
        {filteredUsers.length === 0 ? (
          <p className="admin-empty-message">No hay usuarios que coincidan con los filtros.</p>
        ) : (
          <div className="table-responsive admin-table-wrap">
            <table className="table admin-table align-middle">
              <thead>
                <tr>
                  <th scope="col">Usuario</th>
                  <th scope="col">Contacto</th>
                  <th scope="col">Rol</th>
                  <th scope="col">Estado</th>
                  <th scope="col"><span className="visually-hidden">Acciones</span></th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <Link className="admin-table-primary" to={`/admin/users/${user.id}`}>{user.name}</Link>
                      <span className="admin-table-secondary">{user.email}</span>
                    </td>
                    <td>{user.phone}</td>
                    <td>{getAdminRoleLabel(user.role)}</td>
                    <td><StatusBadge variant={getAdminStatusVariant(user.status)}>{user.status}</StatusBadge></td>
                    <td>
                      <div className="admin-table-actions">
                        <Link className="admin-text-action" to={`/admin/users/${user.id}/edit`}>Editar</Link>
                        <Button variant="outline-brand" className="admin-small-button" onClick={() => toggleStatus(user)}>
                          {user.status === 'Inactivo' ? 'Activar' : 'Desactivar'}
                        </Button>
                        <Button variant="outline-brand" className="admin-small-button" onClick={() => setDeleteId(user.id)}>
                          Eliminar
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminFeedback>
      <Modal open={Boolean(deleteId)} title="Eliminar usuario" onClose={() => setDeleteId(null)}>
        {actionError && <Alert variant="danger">{actionError}</Alert>}
        <p>
          {deleteUser
            ? `¿Eliminar el perfil de ${deleteUser.name}? Esta acción solo afecta los datos de demostración en memoria.`
            : 'El usuario seleccionado ya no está disponible.'}
        </p>
        <div className="admin-inline-actions">
          <Button variant="outline-brand" onClick={() => setDeleteId(null)}>Cancelar</Button>
          <Button onClick={confirmDeleteUser}>Confirmar eliminación</Button>
        </div>
      </Modal>
    </>
  )
}
