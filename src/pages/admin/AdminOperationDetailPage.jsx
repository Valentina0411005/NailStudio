import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AdminFeedback } from '../../components/admin/AdminFeedback.jsx'
import { AdminPageHeader } from '../../components/admin/AdminPageHeader.jsx'
import { Alert } from '../../components/ui/Alert.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { StatusBadge } from '../../components/ui/StatusBadge.jsx'
import { useAdminRole } from '../../hooks/useAdminRole.js'
import { useAsyncData } from '../../hooks/useAsyncData.js'
import { adminOperationRepository } from '../../services/adminOperationRepository.js'
import { formatAdminCurrency, formatAdminDate, getAdminStatusVariant } from '../../utils/adminFormatters.js'

export function AdminOperationDetailPage() {
  const { operationId } = useParams()
  const { role } = useAdminRole()
  const [actionError, setActionError] = useState('')
  const [isFinalizing, setIsFinalizing] = useState(false)
  const loadOperation = useCallback(() => adminOperationRepository.getById(operationId), [operationId])
  const { data: operation, isLoading, error, reload } = useAsyncData(loadOperation)

  async function markAsCompleted() {
    setActionError('')
    setIsFinalizing(true)
    try {
      const updated = await adminOperationRepository.updateStatus(operationId, 'Finalizada')
      if (!updated) throw new Error('No se pudo actualizar el estado de la reserva.')
      reload()
    } catch (requestError) {
      setActionError(requestError.message)
    } finally {
      setIsFinalizing(false)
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
            <div className="admin-detail-content">
              <div className="admin-detail-title-row">
                <div>
                  <p className="admin-detail-eyebrow">{operation.id}</p>
                  <h2>{operation.customer.name}</h2>
                </div>
                <StatusBadge variant={getAdminStatusVariant(operation.status)}>{operation.status}</StatusBadge>
              </div>
              {actionError && <Alert variant="danger">{actionError}</Alert>}
              <dl className="admin-detail-list">
                <div><dt>Correo</dt><dd>{operation.customer.email}</dd></div>
                <div><dt>Teléfono</dt><dd>{operation.customer.phone}</dd></div>
                <div><dt>Fecha</dt><dd>{formatAdminDate(operation.date)}</dd></div>
                <div><dt>Hora</dt><dd>{operation.time}</dd></div>
                <div><dt>Estado del pago</dt><dd>{operation.paymentStatus}</dd></div>
              </dl>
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
              <div className="admin-inline-actions">
                {role === 'administrator'
                  && operation.isCustomerReservation
                  && operation.status !== 'Finalizada'
                  && operation.status !== 'Cancelada' && (
                    <Button disabled={isFinalizing} onClick={markAsCompleted}>
                      {isFinalizing ? 'Actualizando reserva...' : 'Marcar como finalizada'}
                    </Button>
                )}
                <Link className="btn btn-outline-brand studio-button" to="/admin/operations">Volver a operaciones</Link>
              </div>
            </div>
          </section>
        )}
      </AdminFeedback>
    </>
  )
}
