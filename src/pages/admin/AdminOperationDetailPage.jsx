import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AdminFeedback } from '../../components/admin/AdminFeedback.jsx'
import { AdminPageHeader } from '../../components/admin/AdminPageHeader.jsx'
import { Alert } from '../../components/ui/Alert.jsx'
import { StatusBadge } from '../../components/ui/StatusBadge.jsx'
import { ADMIN_ROLES } from '../../contexts/adminRoles.js'
import { useAdminRole } from '../../hooks/useAdminRole.js'
import { useAsyncData } from '../../hooks/useAsyncData.js'
import { adminOperationRepository } from '../../services/adminOperationRepository.js'
import { formatAdminCurrency, formatAdminDate, getAdminStatusVariant } from '../../utils/adminFormatters.js'

export function AdminOperationDetailPage() {
  const { operationId } = useParams()
  const { role } = useAdminRole()
  const [actionError, setActionError] = useState('')
  const [isUpdating, setIsUpdating] = useState(false)
  const loadOperation = useCallback(() => adminOperationRepository.getById(operationId), [operationId])
  const { data: operation, isLoading, error, reload } = useAsyncData(loadOperation)

  async function updateStatus(event) {
    const status = event.target.value
    setActionError('')
    setIsUpdating(true)
    try {
      await adminOperationRepository.updateStatus(operationId, status)
      reload()
    } catch (requestError) {
      setActionError(requestError.message)
      event.target.value = operation.status
    } finally {
      setIsUpdating(false)
    }
  }

  return (
    <>
      <AdminPageHeader title="Detalle de operación" />
      <AdminFeedback isLoading={isLoading} error={error}>
        {!operation ? (
          <p className="admin-empty-message">No se encontró la operación solicitada.</p>
        ) : (
          <section className="admin-detail-card">
            {actionError && <Alert variant="danger">{actionError}</Alert>}
            <div className="admin-detail-content">
              <div className="admin-detail-title-row">
                <div>
                  <p className="admin-detail-eyebrow">{operation.id}</p>
                  <h2>{operation.customer.name}</h2>
                </div>
                <StatusBadge variant={getAdminStatusVariant(operation.status)}>{operation.status}</StatusBadge>
              </div>
              <dl className="admin-detail-list">
                <div><dt>Correo</dt><dd>{operation.customer.email}</dd></div>
                <div><dt>Teléfono</dt><dd>{operation.customer.phone}</dd></div>
                <div><dt>Fecha</dt><dd>{formatAdminDate(operation.date)}</dd></div>
                <div><dt>Hora</dt><dd>{operation.time}</dd></div>
                <div><dt>Estado del pago</dt><dd>{operation.paymentStatus}</dd></div>
              </dl>
              {role === ADMIN_ROLES.administrator && (
                <div className="studio-form-field">
                  <label className="form-label" htmlFor="operation-status">Gestionar estado de la reserva</label>
                  <select
                    className="form-select"
                    id="operation-status"
                    value={operation.status}
                    onChange={updateStatus}
                    disabled={isUpdating}
                  >
                    <option value="Pendiente de confirmación">Pendiente de confirmación</option>
                    <option value="Confirmada">Confirmada</option>
                    <option value="Cancelada">Cancelada</option>
                    <option value="Finalizada">Finalizada</option>
                  </select>
                </div>
              )}
              <div className="admin-operation-services">
                <h3>Servicios seleccionados</h3>
                {operation.services.map((service) => (
                  <div className="admin-operation-service" key={service.id}>
                    <span>{service.name} · {service.durationMinutes} min</span>
                    <strong>{formatAdminCurrency(service.price)}</strong>
                  </div>
                ))}
                <div className="admin-operation-total">
                  <span>Total</span>
                  <strong>{formatAdminCurrency(operation.total)}</strong>
                </div>
              </div>
              <Link className="btn btn-outline-brand studio-button" to="/admin/operations">Volver a operaciones</Link>
            </div>
          </section>
        )}
      </AdminFeedback>
    </>
  )
}
