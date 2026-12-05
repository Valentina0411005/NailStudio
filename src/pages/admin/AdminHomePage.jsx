import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import { AdminFeedback } from '../../components/admin/AdminFeedback.jsx'
import { AdminPageHeader } from '../../components/admin/AdminPageHeader.jsx'
import { Alert } from '../../components/ui/Alert.jsx'
import { StatusBadge } from '../../components/ui/StatusBadge.jsx'
import { ADMIN_ROLES } from '../../contexts/adminRoles.js'
import { useAdminRole } from '../../hooks/useAdminRole.js'
import { useAsyncData } from '../../hooks/useAsyncData.js'
import { adminOperationRepository } from '../../services/adminOperationRepository.js'
import { adminUserRepository } from '../../services/adminUserRepository.js'
import { serviceRepository } from '../../services/serviceRepository.js'
import { formatAdminCurrency, formatAdminDate, getAdminStatusVariant } from '../../utils/adminFormatters.js'

function getLocalDate() {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function SellerDashboard() {
  return (
    <>
      <AdminPageHeader
        title="Espacio de vendedor"
        description="Este rol puede consultar servicios y reservas u operaciones."
      />
      <section className="admin-welcome-panel">
        <span className="admin-welcome-mark" aria-hidden="true">N</span>
        <div>
          <h2>Consulta de demostración</h2>
          <p>No se muestran estadísticas administrativas ni acciones de gestión en este rol.</p>
          <div className="admin-inline-actions">
            <Link className="btn btn-brand studio-button" to="/admin/services">Ver servicios</Link>
            <Link className="btn btn-outline-brand studio-button" to="/admin/operations">Ver reservas y operaciones</Link>
          </div>
        </div>
      </section>
    </>
  )
}

export function AdminHomePage() {
  const { role } = useAdminRole()
  const loadDashboard = useCallback(async () => {
    const [services, users, operations] = await Promise.all([
      serviceRepository.getAll({ includeInactive: true }),
      adminUserRepository.getAll(),
      adminOperationRepository.getAll(),
    ])
    return { services, users, operations }
  }, [])
  const { data, isLoading, error } = useAsyncData(loadDashboard)

  if (role === ADMIN_ROLES.seller) return <SellerDashboard />
  if (role !== ADMIN_ROLES.administrator) {
    return (
      <>
        <AdminPageHeader title="Panel administrativo" description="La selección de rol es solo una demostración visual." />
        <Alert variant="info">El rol Cliente utiliza la tienda pública y su perfil, no las estadísticas administrativas.</Alert>
      </>
    )
  }

  const services = data?.services || []
  const users = data?.users || []
  const operations = data?.operations || []
  const todaysOperations = operations.filter((operation) => operation.date === getLocalDate())
  const pendingCount = operations.filter((operation) => operation.status.toLowerCase().includes('pendient')).length
  const confirmedCount = operations.filter((operation) => operation.status.toLowerCase().includes('confirm')).length
  const demoSales = operations
    .filter((operation) => operation.status === 'Finalizada (demo)')
    .reduce((sum, operation) => sum + operation.total, 0)
  const serviceCounts = operations.reduce((counts, operation) => {
    operation.services.forEach((service) => {
      counts.set(service.name, (counts.get(service.name) || 0) + 1)
    })
    return counts
  }, new Map())
  const mostRequestedServices = [...serviceCounts.entries()]
    .sort((left, right) => right[1] - left[1])
    .slice(0, 5)
  const maxServiceCount = Math.max(1, ...mostRequestedServices.map(([, count]) => count))

  return (
    <>
      <AdminPageHeader
        title="Panel administrativo"
        description="Indicadores basados exclusivamente en datos de ejemplo en memoria."
      />
      <Alert variant="warning">
        Todas las cifras son demostrativas. Las ventas no representan cobros y los registros no confirman disponibilidad.
      </Alert>
      <AdminFeedback isLoading={isLoading} error={error}>
        <section className="admin-metric-grid" aria-label="Indicadores de ejemplo">
          <article className="admin-metric-card"><span>Total de servicios</span><strong>{services.length}</strong><small>Catálogo en memoria</small></article>
          <article className="admin-metric-card"><span>Total de usuarios</span><strong>{users.length}</strong><small>Perfiles demostrativos</small></article>
          <article className="admin-metric-card"><span>Reservas de hoy</span><strong>{todaysOperations.length}</strong><small>Registros de ejemplo</small></article>
          <article className="admin-metric-card"><span>Pendientes</span><strong>{pendingCount}</strong><small>Estado demostrativo</small></article>
          <article className="admin-metric-card"><span>Confirmadas</span><strong>{confirmedCount}</strong><small>No implica confirmación real</small></article>
          <article className="admin-metric-card"><span>Ventas demo</span><strong>{formatAdminCurrency(demoSales)}</strong><small>Sin cobros procesados</small></article>
        </section>
        <div className="admin-dashboard-grid">
          <section className="admin-panel-card">
            <div className="admin-panel-heading">
              <div><h2>Servicios más solicitados</h2><p>Conteo de registros de ejemplo</p></div>
            </div>
            {mostRequestedServices.length === 0 ? (
              <p className="admin-empty-message">Aún no hay operaciones demostrativas.</p>
            ) : (
              <div className="admin-chart-list" aria-label="Servicios más solicitados">
                {mostRequestedServices.map(([name, count]) => (
                  <div className="admin-chart-row" key={name}>
                    <span>{name}</span>
                    <div className="admin-chart-track" aria-hidden="true">
                      <span style={{ width: `${(count / maxServiceCount) * 100}%` }} />
                    </div>
                    <strong>{count}</strong>
                  </div>
                ))}
              </div>
            )}
          </section>
          <section className="admin-panel-card">
            <div className="admin-panel-heading">
              <div><h2>Actividad reciente</h2><p>Reservas y operaciones de demostración</p></div>
              <Link className="admin-text-action" to="/admin/operations">Ver todas</Link>
            </div>
            <div className="admin-activity-list">
              {operations.slice(0, 5).map((operation) => (
                <Link className="admin-activity-item" key={operation.id} to={`/admin/operations/${operation.id}`}>
                  <span><strong>{operation.customer.name}</strong><small>{operation.id} · {formatAdminDate(operation.date)}</small></span>
                  <StatusBadge variant={getAdminStatusVariant(operation.status)}>{operation.status}</StatusBadge>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </AdminFeedback>
    </>
  )
}
