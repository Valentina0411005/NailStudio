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
import { useCart } from '../../hooks/useCart.js'

export function CheckoutSuccessPage() {
  const { reservationId } = useParams()
  const { clearCart } = useCart()
  const [state, setState] = useState({ kind: 'loading', reservation: null, error: null })

  useEffect(() => {
    let active = true
    reservationRepository.getById(reservationId).then(async (reservation) => {
      if (reservation?.paymentStatus === 'Pagado' && reservation.paymentMethod === 'flow') {
        const cartCleared = await clearCart()
        if (!cartCleared) throw new Error('El pago fue confirmado, pero no se pudo limpiar el carrito guardado.')
      }
      if (active) setState({ kind: 'ready', reservation, error: null })
    }).catch((error) => {
      if (active) setState({ kind: 'error', reservation: null, error })
    })

    return () => {
      active = false
    }
  }, [clearCart, reservationId])

  return (
    <div className="content-container store-page-content">
      <StorePageHeading
        eyebrow="Solicitud de reserva"
        title="Solicitud registrada"
      />
      {state.kind === 'loading' && <LoadingState label="Cargando el resumen..." />}
      {state.kind === 'error' && <ErrorState error={state.error} />}
      {state.kind === 'ready' && !state.reservation && (
        <EmptyState
          title="La solicitud ya no está disponible"
          message="Vuelve a elegir los servicios para continuar."
          linkTo="/services"
          linkLabel="Volver a los servicios"
        />
      )}
      {state.kind === 'ready' && state.reservation && (
        <div className="confirmation-layout">
          <Card className="confirmation-status-card">
            <StatusBadge>{state.reservation.status}</StatusBadge>
            <h2>Referencia {state.reservation.id}</h2>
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
                <dt>Estado del pago</dt>
                <dd>{state.reservation.paymentStatus}</dd>
              </div>
            </dl>
            <p>
              {state.reservation.paymentMethod === 'demo'
                ? 'Esta solicitud de demostración no genera un cobro y no confirma una reserva.'
                : 'La reserva queda pendiente de confirmación del estudio, incluso después de completar el pago.'}
            </p>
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
