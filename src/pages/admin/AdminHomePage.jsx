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
import { getAdminDashboardMetrics } from '../../utils/adminDashboard.js'

function getLocalDate() {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getLocalTime() {
  const date = new Date()
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

function getLocalMonth() {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

function getMonthLabel(month) {
  const [year, monthNumber] = month.split('-').map(Number)
  return new Intl.DateTimeFormat('es-CL', { month: 'long', year: 'numeric' })
    .format(new Date(year, monthNumber - 1, 1))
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
          <h2>Consulta</h2>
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
        <AdminPageHeader title="Panel administrativo" />
        <Alert variant="info">El rol Cliente utiliza la tienda pública y su perfil, no las estadísticas administrativas.</Alert>
      </>
    )
  }

  const services = data?.services || []
  const users = data?.users || []
  const operations = data?.operations || []
  const month = getLocalMonth()
  const metrics = getAdminDashboardMetrics(operations, {
  month,
  today: getLocalDate(),
  time: getLocalTime(),
  })
  const serviceCounts = operations
  .filter((operation) => !operation.status.toLowerCase().includes('cancel'))
  .reduce((counts, operation) => {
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
        description="Resumen de reservas, pagos recibidos y actividad del estudio."
      />
      <AdminFeedback isLoading={isLoading} error={error}>
        <section className="admin-metric-grid" aria-label="Indicadores">
          <article className="admin-metric-card"><span>Total de servicios</span><strong>{services.length}</strong><small>Catálogo</small></article>
          <article className="admin-metric-card"><span>Total de usuarios</span><strong>{users.length}</strong><small>Perfiles</small></article>
          <article className="admin-metric-card"><span>Reservas de hoy</span><strong>{metrics.todayReservations.length}</strong><small>Citas activas</small></article>
          <article className="admin-metric-card"><span>Reservas del mes</span><strong>{metrics.monthReservations.length}</strong><small>Citas activas</small></article>
          <article className="admin-metric-card"><span>Pendientes</span><strong>{metrics.pendingCount}</strong><small>Por confirmar</small></article>
          <article className="admin-metric-card"><span>Confirmadas</span><strong>{metrics.confirmedCount}</strong></article>
          <article className="admin-metric-card"><span>Ventas del mes</span><strong>{formatAdminCurrency(metrics.monthSales)}</strong><small>Pagos recibidos en {getMonthLabel(month)}</small></article>
        </section>
        <div className="admin-dashboard-grid">
          <section className="admin-panel-card admin-dashboard-appointments">
            <div className="admin-panel-heading">
              <div><h2>Próximas reservas</h2><p>Horario de las próximas citas activas</p></div>
              <Link className="admin-text-action" to="/admin/operations">Ver todas</Link>
            </div>
            {metrics.upcomingReservations.length === 0 ? (
              <p className="admin-empty-message">No hay próximas reservas.</p>
            ) : (
              <div className="table-responsive admin-table-wrap">
                <table className="table admin-table align-middle">
                  <thead>
                    <tr>
                      <th scope="col">Fecha y hora</th>
                      <th scope="col">Cliente</th>
                      <th scope="col">Servicios</th>
                      <th scope="col">Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {metrics.upcomingReservations.map((operation) => (
                      <tr key={operation.id}>
                        <td>{formatAdminDate(operation.date)} · {operation.time}</td>
                        <td>{operation.customer.name}</td>
                        <td>{operation.services.map((service) => service.name).join(', ')}</td>
                        <td><StatusBadge variant={getAdminStatusVariant(operation.status)}>{operation.status}</StatusBadge></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
          <section className="admin-panel-card">
            <div className="admin-panel-heading">
              <div><h2>Servicios más solicitados</h2><p>Conteo de registros</p></div>
            </div>
            {mostRequestedServices.length === 0 ? (
              <p className="admin-empty-message">Aún no hay operaciones.</p>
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
              <div><h2>Actividad reciente</h2><p>Reservas y operaciones</p></div>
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
