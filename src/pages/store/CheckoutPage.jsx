import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ErrorState } from '../../components/ErrorState.jsx'
import { LoadingState } from '../../components/LoadingState.jsx'
import { OrderSummary } from '../../components/OrderSummary.jsx'
import { StorePageHeading } from '../../components/StorePageHeading.jsx'
import { Form } from '../../components/ui/Form.jsx'
import { FormField } from '../../components/ui/FormField.jsx'
import { useCart } from '../../hooks/useCart.js'
import { authRepository } from '../../services/authRepository.js'
import { paymentRepository } from '../../services/paymentRepository.js'
import { reservationRepository } from '../../services/reservationRepository.js'
import { apiConfig } from '../../services/apiConfig.js'
import { validateCheckout } from '../../utils/customerValidation.js'
import { EmptyState } from '../../components/EmptyState.jsx'
import { Alert } from '../../components/ui/Alert.jsx'

const appointmentTimes = ['10:00', '11:30', '13:00', '15:00', '16:30']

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
  paymentMethod: '',
}

export function CheckoutPage() {
  const navigate = useNavigate()
  const { items, checkoutItems, subtotal, discount, total, clearCart } = useCart()
  const [values, setValues] = useState({
    ...initialValues,
    ...(apiConfig.dataSource === 'rest' ? { paymentMethod: 'mercadopago' } : {}),
  })
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [profileState, setProfileState] = useState({ isLoading: true, error: null })
  const [availability, setAvailability] = useState({
    key: '',
    isLoading: false,
    error: null,
    slots: [],
  })

  const isRestSource = apiConfig.dataSource === 'rest'
  const availabilityKey = `${values.date}|${items.map((item) => item.id).join(',')}`
  const hasAvailabilityForSelection = availability.key === availabilityKey
  const availabilityIsLoading = Boolean(
    values.date && items.length > 0 && (!hasAvailabilityForSelection || availability.isLoading),
  )
  const availabilityError = hasAvailabilityForSelection ? availability.error : null
  const availabilitySlots = hasAvailabilityForSelection
    ? availability.slots
    : isRestSource
      ? []
      : appointmentTimes.map((time) => ({ time, available: true }))

  useEffect(() => {
    let active = true
    authRepository.getSession()
      .then((user) => {
        if (!active) return
        if (user) {
          setValues((current) => ({
            ...current,
            firstName: user.firstName || '',
            lastName: user.lastName || '',
            email: user.email || '',
            phone: user.phone || '',
          }))
        }
        setProfileState({ isLoading: false, error: null })
      })
      .catch((error) => {
        if (active) setProfileState({ isLoading: false, error })
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!values.date || items.length === 0) return undefined

    let active = true
    const requestKey = `${values.date}|${items.map((item) => item.id).join(',')}`
    reservationRepository.getAvailability({
      date: values.date,
      serviceIds: items.map((item) => item.id),
    }).then((slots) => {
      if (active) setAvailability({ key: requestKey, isLoading: false, error: null, slots })
    }).catch((error) => {
      if (active) setAvailability({ key: requestKey, isLoading: false, error, slots: [] })
    })

    return () => {
      active = false
    }
  }, [isRestSource, items, values.date])

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({
      ...current,
      [name]: value,
      ...(name === 'date' ? { time: '' } : {}),
    }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateCheckout(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    if (isRestSource && !availabilitySlots.some((slot) => slot.time === values.time && slot.available)) {
      setErrors((current) => ({ ...current, time: 'Ese horario no está disponible. Selecciona otro.' }))
      return
    }

    setIsSubmitting(true)
    try {
      if (isRestSource || values.paymentMethod === 'mercadopago') {
        const payment = await paymentRepository.createCheckout({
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
          items: checkoutItems,
        })
        window.location.assign(payment.checkoutUrl)
        return
      }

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
      clearCart()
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
        title="Datos para continuar"
        description="Indica tus datos y una preferencia de fecha y hora."
        parentItems={[{ label: 'Reservas', to: '/cart' }]}
      />
      {profileState.isLoading ? (
        <LoadingState label="Cargando los datos de tu cuenta..." />
      ) : profileState.error ? (
        <ErrorState error={profileState.error} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No hay servicios para reservar"
          message="Agrega al menos un servicio antes de continuar."
          linkTo="/services"
          linkLabel="Explorar servicios"
        />
      ) : (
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
                  <legend>Preferencia de atención</legend>
                  {availabilityError && (
                    <Alert variant="danger">No se pudieron consultar los horarios: {availabilityError.message}</Alert>
                  )}
                  <div className="row g-3">
                    <div className="col-md-6">
                      <FormField
                        error={errors.date}
                        id="checkout-date"
                        label="Fecha preferida"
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
                        <label className="form-label" htmlFor="checkout-time">Hora preferida</label>
                        <select
                          aria-describedby={errors.time ? 'checkout-time-error' : undefined}
                          aria-invalid={Boolean(errors.time)}
                          className={`form-select${errors.time ? ' is-invalid' : ''}`}
                          id="checkout-time"
                          name="time"
                          onChange={handleChange}
                          required
                          value={values.time}
                        >
                          <option value="">Selecciona un horario</option>
                          {availabilitySlots.map(({ time, available }) => (
                            <option disabled={!available || availabilityIsLoading} key={time} value={time}>
                              {time}{available ? '' : ' · No disponible'}
                            </option>
                          ))}
                        </select>
                        {errors.time && <div className="invalid-feedback d-block" id="checkout-time-error">{errors.time}</div>}
                        {availabilityIsLoading && <small>Consultando horarios disponibles...</small>}
                        {isRestSource && !availabilityIsLoading && values.date && !availabilityError
                          && availabilitySlots.every((slot) => !slot.available) && (
                            <small>No quedan horarios disponibles para esta fecha.</small>
                        )}
                        {isRestSource && !values.date && <small>Primero selecciona una fecha para consultar horarios.</small>}
                      </div>
                    </div>
                  </div>
                </fieldset>

                <fieldset className="checkout-fieldset">
                  <legend>Método de pago</legend>
                  <div className="checkout-payment-options">
                    {!isRestSource && (
                      <>
                        <label htmlFor="payment-in-studio">
                          <input
                            checked={values.paymentMethod === 'presencial'}
                            id="payment-in-studio"
                            name="paymentMethod"
                            onChange={handleChange}
                            type="radio"
                            value="presencial"
                          />
                          <span>Pago presencial en el estudio</span>
                        </label>
                        <label htmlFor="payment-to-coordinate">
                          <input
                            checked={values.paymentMethod === 'coordinar'}
                            id="payment-to-coordinate"
                            name="paymentMethod"
                            onChange={handleChange}
                            type="radio"
                            value="coordinar"
                          />
                          <span>Definir método con el estudio</span>
                        </label>
                        <label htmlFor="payment-mercadopago">
                          <input
                            checked={values.paymentMethod === 'mercadopago'}
                            id="payment-mercadopago"
                            name="paymentMethod"
                            onChange={handleChange}
                            type="radio"
                            value="mercadopago"
                          />
                          <span>Pago online con Mercado Pago (requiere backend configurado)</span>
                        </label>
                      </>
                    )}
                    {isRestSource && (
                      <label htmlFor="payment-mercadopago-rest">
                        <input
                          checked={values.paymentMethod === 'mercadopago'}
                          id="payment-mercadopago-rest"
                          name="paymentMethod"
                          onChange={handleChange}
                          type="radio"
                          value="mercadopago"
                        />
                        <span>Pago en línea seguro con Mercado Pago</span>
                      </label>
                    )}
                  </div>
                  {errors.paymentMethod && <p className="field-error">{errors.paymentMethod}</p>}
                </fieldset>

                <button className="btn btn-brand studio-button" disabled={isSubmitting || availabilityIsLoading} type="submit">
                  {isSubmitting
                    ? isRestSource || values.paymentMethod === 'mercadopago' ? 'Conectando con el pago...' : 'Preparando solicitud...'
                    : isRestSource ? 'Continuar a Mercado Pago'
                      : values.paymentMethod === 'mercadopago' ? 'Continuar a Mercado Pago' : 'Crear solicitud'}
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
