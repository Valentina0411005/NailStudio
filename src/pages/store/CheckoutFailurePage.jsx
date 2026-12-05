import { Link, useLocation } from 'react-router-dom'
import { StorePageHeading } from '../../components/StorePageHeading.jsx'
import { Alert } from '../../components/ui/Alert.jsx'

const defaultMessage = 'Este estado de error es un ejemplo para preparar el flujo ante una futura respuesta fallida del backend.'

export function CheckoutFailurePage() {
  const location = useLocation()
  const message = location.state?.message || defaultMessage

  return (
    <div className="content-container store-page-content checkout-failure-page">
      <StorePageHeading
        eyebrow="Solicitud no completada"
        title="No se pudo completar el proceso"
        description="Puedes revisar el carrito e intentarlo de nuevo."
      />
      <Alert variant="warning">
        {message} No se confirmó una reserva y no se procesó ningún pago.
      </Alert>
      <div className="checkout-failure-actions">
        <Link className="btn btn-brand studio-button" to="/checkout">Volver a intentar</Link>
        <Link className="btn btn-outline-brand studio-button" to="/cart">Revisar el carrito</Link>
      </div>
    </div>
  )
}
