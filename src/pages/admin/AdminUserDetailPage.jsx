import { useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AdminFeedback } from '../../components/admin/AdminFeedback.jsx'
import { AdminPageHeader } from '../../components/admin/AdminPageHeader.jsx'
import { StatusBadge } from '../../components/ui/StatusBadge.jsx'
import { useAsyncData } from '../../hooks/useAsyncData.js'
import { adminUserRepository } from '../../services/adminUserRepository.js'
import { formatAdminDate, getAdminRoleLabel, getAdminStatusVariant } from '../../utils/adminFormatters.js'

export function AdminUserDetailPage() {
  const { userId } = useParams()
  const loadUser = useCallback(() => adminUserRepository.getById(userId), [userId])
  const { data: user, isLoading, error } = useAsyncData(loadUser)

  return (
    <>
      <AdminPageHeader title="Detalle del usuario" />
      <AdminFeedback isLoading={isLoading} error={error}>
        {!user ? (
          <p className="admin-empty-message">No se encontró el usuario solicitado.</p>
        ) : (
          <section className="admin-detail-card">
            <div className="admin-detail-content">
              <div className="admin-detail-title-row">
                <div>
                  <p className="admin-detail-eyebrow">{getAdminRoleLabel(user.role)}</p>
                  <h2>{user.name}</h2>
                </div>
                <StatusBadge variant={getAdminStatusVariant(user.status)}>{user.status}</StatusBadge>
              </div>
              <dl className="admin-detail-list">
                <div><dt>Correo electrónico</dt><dd>{user.email}</dd></div>
                <div><dt>Teléfono</dt><dd>{user.phone}</dd></div>
                <div><dt>Fecha de registro</dt><dd>{formatAdminDate(user.createdAt)}</dd></div>
              </dl>
              <div className="admin-inline-actions">
                <Link className="btn btn-brand studio-button" to={`/admin/users/${user.id}/edit`}>Editar usuario</Link>
                <Link className="btn btn-outline-brand studio-button" to="/admin/users">Volver a usuarios</Link>
              </div>
            </div>
          </section>
        )}
      </AdminFeedback>
    </>
  )
}
