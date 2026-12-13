import { useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AdminFeedback } from '../../components/admin/AdminFeedback.jsx'
import { AdminPageHeader } from '../../components/admin/AdminPageHeader.jsx'
import { StatusBadge } from '../../components/ui/StatusBadge.jsx'
import { useAdminRole } from '../../hooks/useAdminRole.js'
import { useAsyncData } from '../../hooks/useAsyncData.js'
import { serviceRepository } from '../../services/serviceRepository.js'
import { formatAdminCurrency, getAdminStatusVariant } from '../../utils/adminFormatters.js'

export function AdminServiceDetailPage() {
  const { serviceId } = useParams()
  const { role } = useAdminRole()
  const loadService = useCallback(
    () => serviceRepository.getById(serviceId, { includeInactive: true }),
    [serviceId],
  )
  const { data: service, isLoading, error } = useAsyncData(loadService)

  return (
    <>
      <AdminPageHeader title="Detalle del servicio" description="Información del servicio seleccionado." />
      <AdminFeedback isLoading={isLoading} error={error}>
        {!service ? (
          <p className="admin-empty-message">No se encontró el servicio solicitado.</p>
        ) : (
          <section className="admin-detail-card">
            <img className="admin-service-detail-image" src={service.displayImage || service.image} alt="" />
            <div className="admin-detail-content">
              <div className="admin-detail-title-row">
                <div>
                  <p className="admin-detail-eyebrow">{service.categoryName}</p>
                  <h2>{service.name}</h2>
                </div>
                <StatusBadge variant={getAdminStatusVariant(service.status)}>{service.status}</StatusBadge>
              </div>
              <p>{service.fullDescription}</p>
              <dl className="admin-detail-list">
                <div><dt>Precio</dt><dd>{formatAdminCurrency(service.price)}</dd></div>
                <div><dt>Duración estimada</dt><dd>{service.durationMinutes} minutos</dd></div>
                {Number.isInteger(service.stock) && (
                  <div><dt>Cupos disponibles</dt><dd>{service.stock}</dd></div>
                )}
                <div><dt>Descripción breve</dt><dd>{service.description}</dd></div>
              </dl>
              {service.features.length > 0 && (
                <div>
                  <h3>Características</h3>
                  <ul className="admin-feature-list">{service.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
                </div>
              )}
              <div className="admin-inline-actions">
                {role === 'administrator' && (
                  <Link className="btn btn-brand studio-button" to={`/admin/services/${service.id}/edit`}>Editar servicio</Link>
                )}
                <Link className="btn btn-outline-brand studio-button" to="/admin/services">Volver a servicios</Link>
              </div>
            </div>
          </section>
        )}
      </AdminFeedback>
    </>
  )
}
