import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { OrderSummary } from '../../components/OrderSummary.jsx'
import { StorePageHeading } from '../../components/StorePageHeading.jsx'
import { Form } from '../../components/ui/Form.jsx'
import { FormField } from '../../components/ui/FormField.jsx'
import { useCart } from '../../hooks/useCart.js'
import { reservationRepository } from '../../services/reservationRepository.js'
import { authRepository } from '../../services/authRepository.js'
import { apiConfig } from '../../services/apiConfig.js'
import { validateCheckout } from '../../utils/customerValidation.js'
import { EmptyState } from '../../components/EmptyState.jsx'
import { Alert } from '../../components/ui/Alert.jsx'
import { LoadingState } from '../../components/LoadingState.jsx'

const appointmentTimes = ['10:00', '11:30', '13:00', '15:00', '16:30']
const defaultAppointmentSlots = appointmentTimes.map((time) => ({ time, available: true }))

function getTodayDate() {
  const today = new Date()
  return [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-')
}

const initialValues = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  date: '',
  time: '',
  paymentMethod: apiConfig.dataSource === 'rest' ? 'flow' : 'demo',
}

export function CheckoutPage() {
  const navigate = useNavigate()
  const {
    items, subtotal, discount, total, clearCart, isCartReady, persistenceError,
  } = useCart()
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [sessionState, setSessionState] = useState({ isAuthenticated: false, error: null })
  const [availabilityResult, setAvailabilityResult] = useState({
    key: '',
    slots: defaultAppointmentSlots,
    error: null,
  })
  const editedFieldsRef = useRef(new Set())
  const availabilityRequestRef = useRef(0)
  const serviceIdsKey = items.map(({ id }) => String(id)).join(',')
  const availabilityKey = values.date && items.length
    ? `${values.date}|${serviceIdsKey}`
    : ''
  const hasCurrentAvailability = Boolean(
    availabilityKey && availabilityResult.key === availabilityKey,
  )
  const appointmentSlots = hasCurrentAvailability
    ? availabilityResult.slots
    : defaultAppointmentSlots
  const availabilityState = {
    loading: Boolean(availabilityKey && !hasCurrentAvailability),
    error: hasCurrentAvailability ? availabilityResult.error : null,
  }

  useEffect(() => {
    const requestId = ++availabilityRequestRef.current
    if (!values.date || !items.length) {
      return
    }

    reservationRepository.getAvailability({
      date: values.date,
      serviceIds: serviceIdsKey ? serviceIdsKey.split(',') : [],
      items,
    }).then((slots) => {
      if (requestId !== availabilityRequestRef.current) return
      setAvailabilityResult({ key: availabilityKey, slots, error: null })
      setValues((current) => slots.some((slot) => slot.time === current.time && slot.available)
        ? current
        : { ...current, time: '' })
    }).catch((error) => {
      if (requestId !== availabilityRequestRef.current) return
      setAvailabilityResult({
        key: availabilityKey,
        slots: appointmentTimes.map((time) => ({ time, available: false })),
        error,
      })
      setValues((current) => ({ ...current, time: '' }))
    })
  }, [availabilityKey, items, serviceIdsKey, values.date])

  useEffect(() => {
    let active = true
    authRepository.getSession()
      .then((user) => {
        if (!active) return
        if (user) {
          const [firstName = '', ...lastName] = (user.fullName || `${user.firstName || ''} ${user.lastName || ''}`)
            .trim()
            .split(/\s+/)
          const profileValues = {
            firstName,
            lastName: lastName.join(' '),
            email: user.email || '',
            phone: user.phone || '',
          }
          setValues((current) => {
            const next = { ...current }
            Object.entries(profileValues).forEach(([field, value]) => {
              if (!editedFieldsRef.current.has(field)) next[field] = value
            })
            return next
          })
        }
        setSessionState({ isAuthenticated: Boolean(user), error: null })
      })
      .catch((error) => {
        if (active) setSessionState({ isAuthenticated: false, error })
      })

    return () => {
      active = false
    }
  }, [])

  function handleChange(event) {
    const { name, value } = event.target
    editedFieldsRef.current.add(name)
    if (name === 'date') {
      setAvailabilityResult({ key: '', slots: defaultAppointmentSlots, error: null })
    }
    if (name === 'date' && !value) {
      setValues((current) => ({ ...current, date: value, time: '' }))
    } else {
      setValues((current) => ({ ...current, [name]: value }))
    }
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateCheckout(values)
    if (availabilityState.loading) {
      nextErrors.time = 'Espera a que se carguen los horarios disponibles.'
    } else if (availabilityState.error) {
      nextErrors.time = 'No se pudo verificar la disponibilidad. Inténtalo nuevamente.'
    } else if (values.time && !appointmentSlots.some((slot) => (
      slot.time === values.time && slot.available
    ))) {
      nextErrors.time = 'Ese horario no está disponible. Selecciona otro.'
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setIsSubmitting(true)
    try {
      const reservation = await reservationRepository.createDemo({
        customer: {
          firstName: values.firstName.trim(),
          lastName: values.lastName.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
        },
        appointment: {
          date: values.date,
          time: values.time,
        },
        items,
        subtotal,
        discount,
        total,
        paymentMethod: values.paymentMethod,
      })
      if (reservation.checkoutUrl) {
        window.location.assign(reservation.checkoutUrl)
        return
      }
      if (apiConfig.dataSource === 'rest' && reservation.paymentStatus !== 'Pagado') {
        throw new Error('El servidor no confirmó el pago. No se registró la reserva.')
      }
      const cartCleared = await clearCart()
      if (!cartCleared) {
        throw new Error('La solicitud se completó, pero no se pudo sincronizar el carrito.')
      }
      navigate(`/checkout/success/${encodeURIComponent(reservation.id)}`)
    } catch (error) {
      setIsSubmitting(false)
      navigate('/checkout/failure', {
        state: { message: error.message },
      })
    }
  }

  return (
    <div className="content-container store-page-content">
      <StorePageHeading
        eyebrow="Solicitud de reserva"
        title="Agenda tu servicio"
        description="Indica tus datos de contacto y selecciona la fecha y hora para tu cita."
        parentItems={[{ label: 'Reservas', to: '/cart' }]}
      />
      {sessionState.isAuthenticated && (
        <Alert variant="success">Completamos tus datos desde tu cuenta. Puedes editarlos antes de continuar.</Alert>
      )}
      {sessionState.error && (
        <Alert variant="warning">
          No pudimos cargar los datos de tu sesión. Complétalos manualmente para agendar: {sessionState.error.message}
        </Alert>
      )}
      {!isCartReady && <LoadingState label="Cargando el carrito de tu cuenta..." />}
      {persistenceError && (
        <Alert variant="danger">
          No se pudo sincronizar el carrito con el servidor: {persistenceError.message}
        </Alert>
      )}
      {isCartReady && items.length === 0 ? (
        <EmptyState
          title="No hay servicios para reservar"
          message="Agrega al menos un servicio antes de continuar."
          linkTo="/services"
          linkLabel="Explorar servicios"
        />
      ) : isCartReady && (
        <div className="row g-4 checkout-layout">
          <div className="col-lg-7">
            <section className="checkout-form-card">
              <Form noValidate onSubmit={handleSubmit}>
                <fieldset className="checkout-fieldset">
                  <legend>Datos del cliente</legend>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <FormField
                        autoComplete="given-name"
                        error={errors.firstName}
                        id="checkout-first-name"
                        label="Nombre"
                        name="firstName"
                        onChange={handleChange}
                        required
                        value={values.firstName}
                      />
                    </div>
                    <div className="col-md-6">
                      <FormField
                        autoComplete="family-name"
                        error={errors.lastName}
                        id="checkout-last-name"
                        label="Apellido"
                        name="lastName"
                        onChange={handleChange}
                        required
                        value={values.lastName}
                      />
                    </div>
                    <div className="col-md-6">
                      <FormField
                        autoComplete="email"
                        error={errors.email}
                        id="checkout-email"
                        label="Correo electrónico"
                        name="email"
                        onChange={handleChange}
                        required
                        type="email"
                        value={values.email}
                      />
                    </div>
                    <div className="col-md-6">
                      <FormField
                        autoComplete="tel"
                        error={errors.phone}
                        id="checkout-phone"
                        label="Teléfono"
                        name="phone"
                        onChange={handleChange}
                        required
                        type="tel"
                        value={values.phone}
                      />
                    </div>
                  </div>
                </fieldset>

                <fieldset className="checkout-fieldset">
                  <legend>Fecha y hora de la cita</legend>
                  {availabilityState.loading && <p role="status">Consultando horarios ocupados…</p>}
                  {availabilityState.error && (
                    <Alert variant="danger">
                      No se pudieron consultar las horas ocupadas: {availabilityState.error.message}
                    </Alert>
                  )}
                  <div className="row g-3">
                    <div className="col-md-6">
                      <FormField
                        error={errors.date}
                        helpText="Selecciona el día en que quieres recibir el servicio."
                        id="checkout-date"
                        label="Fecha del servicio"
                        min={getTodayDate()}
                        name="date"
                        onChange={handleChange}
                        required
                        type="date"
                        value={values.date}
                      />
                    </div>
                    <div className="col-md-6">
                      <div className="studio-form-field">
                        <label className="form-label" htmlFor="checkout-time">Hora del servicio</label>
                        <select
                          aria-describedby={errors.time ? 'checkout-time-error' : undefined}
                          aria-invalid={Boolean(errors.time)}
                          className={`form-select checkout-time-select${errors.time ? ' is-invalid' : ''}`}
                          disabled={availabilityState.loading || Boolean(availabilityState.error)}
                          id="checkout-time"
                          name="time"
                          onChange={handleChange}
                          required
                          value={values.time}
                        >
                          <option value="">Selecciona la hora de tu cita</option>
                          {appointmentSlots.map(({ time, available }) => (
                            <option disabled={!available} key={time} value={time}>
                              {available ? time : `${time} (Ocupada)`}
                            </option>
                          ))}
                        </select>
                        {errors.time && <div className="invalid-feedback d-block" id="checkout-time-error">{errors.time}</div>}
                      </div>
                    </div>
                  </div>
                </fieldset>

                <fieldset className="checkout-fieldset">
                  {apiConfig.dataSource === 'rest' ? (
                    <>
                      <legend>Pago en línea</legend>
                      <p>El pago total se procesa en Flow. La hora solicitada queda pendiente de confirmación del estudio.</p>
                    </>
                  ) : (
                    <>
                      <legend>Modo de demostración</legend>
                      <p>Se guardará una solicitud de ejemplo. No se realizará un cobro ni se confirmará el pago o la reserva.</p>
                    </>
                  )}
                </fieldset>

                <button className="btn btn-brand studio-button" disabled={isSubmitting} type="submit">
                  {isSubmitting
                    ? (apiConfig.dataSource === 'rest' ? 'Conectando con Flow...' : 'Guardando solicitud...')
                    : (apiConfig.dataSource === 'rest' ? 'Continuar a Flow' : 'Crear solicitud de demostración')}
                </button>
              </Form>
            </section>
            {import.meta.env.DEV && (
              <p className="checkout-failure-preview">
                <Link to="/checkout/failure">Ver pantalla de fallo</Link>
              </p>
            )}
          </div>
          <aside className="col-lg-5">
            <OrderSummary
              discount={discount}
              items={items}
              subtotal={subtotal}
              title="Resumen"
              total={total}
            />
            <p className="checkout-duration-note">
              Duración estimada: {items.reduce((sum, item) => sum + item.durationMinutes, 0)} minutos.
            </p>
          </aside>
        </div>
      )}
    </div>
  )
}
