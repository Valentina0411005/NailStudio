import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { EmptyState } from '../../components/EmptyState.jsx'
import { ErrorState } from '../../components/ErrorState.jsx'
import { LoadingState } from '../../components/LoadingState.jsx'
import { OrderSummary } from '../../components/OrderSummary.jsx'
import { StorePageHeading } from '../../components/StorePageHeading.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { StatusBadge } from '../../components/ui/StatusBadge.jsx'
import { reservationRepository } from '../../services/reservationRepository.js'

export function CheckoutSuccessPage() {
  const { reservationId } = useParams()
  const [state, setState] = useState({ kind: 'loading', reservation: null, error: null })

  useEffect(() => {
    let active = true
    reservationRepository.getById(reservationId).then((reservation) => {
      if (active) setState({ kind: 'ready', reservation, error: null })
    }).catch((error) => {
      if (active) setState({ kind: 'error', reservation: null, error })
    })

    return () => {
      active = false
    }
  }, [reservationId])

  return (
    <div className="content-container store-page-content">
      <StorePageHeading
        eyebrow="Demostración en memoria"
        title="Solicitud registrada como ejemplo"
        description="Esta pantalla no confirma una cita real ni indica que se haya realizado un pago."
      />
      {state.kind === 'loading' && <LoadingState label="Cargando el resumen demostrativo..." />}
      {state.kind === 'error' && <ErrorState error={state.error} />}
      {state.kind === 'ready' && !state.reservation && (
        <EmptyState
          title="La solicitud ya no está disponible"
          message="Los datos de demostración viven solo en memoria y pueden desaparecer al recargar la página."
          linkTo="/services"
          linkLabel="Volver a los servicios"
        />
      )}
      {state.kind === 'ready' && state.reservation && (
        <div className="confirmation-layout">
          <Card className="confirmation-status-card">
            <StatusBadge>{state.reservation.status}</StatusBadge>
            <h2>Referencia {state.reservation.id}</h2>
            <p>
              La solicitud se guardó únicamente en memoria. La fecha y la hora son preferencias sin confirmación de disponibilidad.
            </p>
            <p className="confirmation-no-payment">{state.reservation.paymentStatus}.</p>
            <dl className="confirmation-details">
              <div>
                <dt>Cliente</dt>
                <dd>{state.reservation.customer.firstName} {state.reservation.customer.lastName}</dd>
              </div>
              <div>
                <dt>Contacto</dt>
                <dd>{state.reservation.customer.email} · {state.reservation.customer.phone}</dd>
              </div>
              <div>
                <dt>Fecha y hora preferidas</dt>
                <dd>{state.reservation.appointment.date} · {state.reservation.appointment.time}</dd>
              </div>
              <div>
                <dt>Preferencia de pago</dt>
                <dd>{state.reservation.paymentMethod === 'presencial' ? 'Pago presencial' : 'Por coordinar'}</dd>
              </div>
            </dl>
          </Card>
          <OrderSummary
            discount={state.reservation.discount}
            items={state.reservation.items}
            subtotal={state.reservation.subtotal}
            title="Servicios de la solicitud"
            total={state.reservation.total}
          />
          <Link className="btn btn-outline-brand studio-button" to="/services">Seguir explorando</Link>
        </div>
      )}
    </div>
  )
}
