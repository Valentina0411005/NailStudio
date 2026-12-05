import { useState } from 'react'
import { Link } from 'react-router-dom'
import { StorePageHeading } from '../../components/StorePageHeading.jsx'
import { Alert } from '../../components/ui/Alert.jsx'
import { Form } from '../../components/ui/Form.jsx'
import { FormField } from '../../components/ui/FormField.jsx'
import { authRepository } from '../../services/authRepository.js'
import { validateRegistration } from '../../utils/customerValidation.js'

const initialValues = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  acceptedTerms: false,
}

export function RegisterPage() {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [feedback, setFeedback] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(event) {
    const { name, value, checked, type } = event.target
    setValues((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
    setFeedback(null)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateRegistration(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      return
    }

    setIsSubmitting(true)
    try {
      await authRepository.register({
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        phone: values.phone,
        password: values.password,
      })
      setFeedback({
        variant: 'success',
        message: 'Cuenta de prueba creada en memoria. Inicia sesión antes de recargar o cerrar la aplicación.',
      })
    } catch (error) {
      setFeedback({ variant: 'danger', message: error.message })
    } finally {
      setValues((current) => ({ ...current, password: '', confirmPassword: '' }))
      setIsSubmitting(false)
    }
  }

  return (
    <div className="content-container store-page-content account-page">
      <StorePageHeading
        eyebrow="Bienvenida"
        title="Crear una cuenta"
        description="Crea una cuenta temporal para probar el flujo de acceso."
      />
      <section className="account-form-card">
        <Alert variant="light">
          Modo de prueba: la cuenta y su contraseña se mantienen solo en memoria. No uses una contraseña real; los datos se borran al recargar o cerrar la aplicación.
        </Alert>
        <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-md-6">
              <FormField
                autoComplete="off"
                error={errors.firstName}
                id="register-first-name"
                label="Nombre"
                name="firstName"
                onChange={handleChange}
                required
                value={values.firstName}
              />
            </div>
            <div className="col-md-6">
              <FormField
                autoComplete="off"
                error={errors.lastName}
                id="register-last-name"
                label="Apellido"
                name="lastName"
                onChange={handleChange}
                required
                value={values.lastName}
              />
            </div>
            <div className="col-md-6">
              <FormField
                autoComplete="off"
                error={errors.email}
                id="register-email"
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
                autoComplete="off"
                error={errors.phone}
                id="register-phone"
                label="Teléfono"
                name="phone"
                onChange={handleChange}
                required
                type="tel"
                value={values.phone}
              />
            </div>
            <div className="col-md-6">
              <FormField
                autoComplete="off"
                error={errors.password}
                id="register-password"
                label="Contraseña"
                name="password"
                onChange={handleChange}
                required
                type="password"
                value={values.password}
              />
            </div>
            <div className="col-md-6">
              <FormField
                autoComplete="off"
                error={errors.confirmPassword}
                id="register-confirm-password"
                label="Confirmar contraseña"
                name="confirmPassword"
                onChange={handleChange}
                required
                type="password"
                value={values.confirmPassword}
              />
            </div>
          </div>
          <div className="account-terms-field">
            <label htmlFor="register-terms">
              <input
                aria-describedby={errors.acceptedTerms ? 'register-terms-error' : undefined}
                aria-invalid={Boolean(errors.acceptedTerms)}
                checked={values.acceptedTerms}
                id="register-terms"
                name="acceptedTerms"
                onChange={handleChange}
                required
                type="checkbox"
              />
              Acepto los términos de demostración; los términos legales aún deben definirse.
            </label>
            {errors.acceptedTerms && (
              <p className="field-error" id="register-terms-error">{errors.acceptedTerms}</p>
            )}
          </div>
          {feedback && (
            <Alert variant={feedback.variant}>
              {feedback.message}
              {feedback.variant === 'success' && <> <Link to="/account/login">Ir a iniciar sesión</Link></>}
            </Alert>
          )}
          <button className="btn btn-brand studio-button" disabled={isSubmitting} type="submit">
            {isSubmitting ? 'Creando cuenta…' : 'Crear cuenta de prueba'}
          </button>
        </Form>
        <p className="account-form-footnote">
          ¿Ya tienes cuenta? <Link to="/account/login">Ir a iniciar sesión</Link>
        </p>
      </section>
    </div>
  )
}
