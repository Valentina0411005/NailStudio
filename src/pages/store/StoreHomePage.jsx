import { useCallback } from 'react'
import { useAsyncData } from '../../hooks/useAsyncData.js'
import { LoadingState } from '../../components/LoadingState.jsx'
import { ErrorState } from '../../components/ErrorState.jsx'
import { serviceRepository } from '../../services/serviceRepository.js'

export function StoreHomePage() {
  const loadServices = useCallback(() => serviceRepository.getAll(), [])
  const { data: services, isLoading, error } = useAsyncData(loadServices)

  return (
    <section>
      <div className="welcome-panel p-4 p-md-5 mb-4">
        <p className="text-uppercase small fw-semibold text-secondary mb-2">Bienvenida a NailStudio</p>
        <h1 className="display-5 fw-semibold">Cuidado profesional para tus manos y pies</h1>
        <p className="lead mb-0">
          Esta base técnica está lista para conectar el catálogo con el backend cuando se definan sus contratos.
        </p>
      </div>
      <h2 className="h4 mb-3">Servicios de ejemplo</h2>
      {isLoading && <LoadingState label="Cargando servicios..." />}
      {error && <ErrorState error={error} />}
      {services && (
        <ul className="list-group">
          {services.map((service) => (
            <li className="list-group-item d-flex justify-content-between gap-3" key={service.id}>
              <span>
                <strong className="d-block">{service.name}</strong>
                <span className="text-secondary">{service.description}</span>
              </span>
              <span className="text-nowrap">{service.durationMinutes} min</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
