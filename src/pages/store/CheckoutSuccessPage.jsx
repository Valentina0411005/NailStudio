import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { EmptyState } from '../../components/EmptyState.jsx'
import { ErrorState } from '../../components/ErrorState.jsx'
import { LoadingState } from '../../components/LoadingState.jsx'
import { OrderSummary } from '../../components/OrderSummary.jsx'
import { StorePageHeading } from '../../components/StorePageHeading.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { StatusBadge } from '../../components/ui/StatusBadge.jsx'
import { Alert } from '../../components/ui/Alert.jsx'
import { reservationRepository } from '../../services/reservationRepository.js'
import { useCart } from '../../hooks/useCart.js'

export function CheckoutSuccessPage() {
  const { reservationId } = useParams()
  const { clearCart } = useCart()
  const [state, setState] = useState({ kind: 'loading', reservation: null, error: null })
  const [cartCleanupError, setCartCleanupError] = useState(null)
  const cartCleanupAttempted = useRef(false)

  useEffect(() => {
    let active = true
    reservationRepository.getById(reservationId).then((reservation) => {
      if (active) {
        setState({ kind: 'ready', reservation, error: null })
        if (reservation?.paymentStatus?.toLowerCase() === 'pagado' && !cartCleanupAttempted.current) {
          cartCleanupAttempted.current = true
          clearCart().catch((error) => {
            if (active) setCartCleanupError(error)
          })
        }
      }
    }).catch((error) => {
      if (active) setState({ kind: 'error', reservation: null, error })
    })

    return () => {
      active = false
    }
  }, [reservationId, clearCart])

  return (
    <div className="content-container store-page-content">
      <StorePageHeading
        eyebrow="Solicitud de reserva"
        title="Solicitud registrada"
      />
      {state.kind === 'loading' && <LoadingState label="Cargando el resumen..." />}
      {state.kind === 'error' && <ErrorState error={state.error} />}
      {cartCleanupError && (
        <Alert variant="warning">
          El pago está registrado, pero no se pudo vaciar tu carrito: {cartCleanupError.message}
        </Alert>
      )}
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
                <dt>Preferencia de pago</dt>
                <dd>
                  {state.reservation.paymentMethod === 'flow'
                    ? 'Flow'
                    : state.reservation.paymentMethod === 'presencial'
                    ? 'Pago presencial'
                    : state.reservation.paymentMethod === 'mercadopago'
                      ? 'Mercado Pago'
                      : 'Por coordinar'}
                </dd>
              </div>
              <div>
                <dt>Estado del pago</dt>
                <dd>{state.reservation.paymentStatus || 'Pendiente'}</dd>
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
