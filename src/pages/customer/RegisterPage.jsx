import { useCallback, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { StorePageHeading } from '../../components/StorePageHeading.jsx'
import { Alert } from '../../components/ui/Alert.jsx'
import { Form } from '../../components/ui/Form.jsx'
import { FormField } from '../../components/ui/FormField.jsx'
import { GoogleAuthButton } from '../../components/GoogleAuthButton.jsx'
import { authRepository } from '../../services/authRepository.js'
import { validateRegistration } from '../../utils/customerValidation.js'
import { localCommunes, localRegion } from '../../data/localCoverage.js'

const initialValues = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  run: '',
  birthDate: '',
  address: '',
  region: '',
  commune: '',
  password: '',
  confirmPassword: '',
  acceptedTerms: false,
}

export function RegisterPage() {
  const navigate = useNavigate()
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [feedback, setFeedback] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false)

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
        run: values.run,
        birthDate: values.birthDate,
        address: values.address,
        region: values.region,
        commune: values.commune,
        password: values.password,
      })
      setFeedback({
        variant: 'success',
        message: 'Cuenta creada correctamente.',
      })
    } catch (error) {
      setFeedback({ variant: 'danger', message: error.message })
    } finally {
      setValues((current) => ({ ...current, password: '', confirmPassword: '' }))
      setIsSubmitting(false)
    }
  }

  const handleGoogleCredential = useCallback(async (response) => {
    setFeedback(null)
    setIsGoogleSubmitting(true)
    try {
      await authRepository.continueWithGoogle(response)
      navigate('/account/profile')
    } catch (error) {
      setFeedback({ variant: 'danger', message: error.message })
    } finally {
      setIsGoogleSubmitting(false)
    }
  }, [navigate])

  return (
    <div className="content-container store-page-content account-page">
      <StorePageHeading
        eyebrow="Bienvenida"
        title="Crear una cuenta"
        description="Completa tus datos para crear una cuenta."
      />
      <section className="account-form-card">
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
                error={errors.run}
                helpText="Opcional. Formato 12345678-5."
                id="register-run"
                label="RUN"
                name="run"
                onChange={handleChange}
                value={values.run}
              />
            </div>
            <div className="col-md-6">
              <FormField
                autoComplete="bday"
                error={errors.birthDate}
                id="register-birth-date"
                label="Fecha de nacimiento (opcional)"
                name="birthDate"
                onChange={handleChange}
                type="date"
                value={values.birthDate}
              />
            </div>
            <div className="col-12">
              <FormField
                autoComplete="street-address"
                error={errors.address}
                id="register-address"
                label="Dirección"
                maxLength={255}
                name="address"
                onChange={handleChange}
                required
                value={values.address}
              />
            </div>
            <div className="col-md-6">
              <div className="studio-form-field">
                <label className="form-label" htmlFor="register-region">Región</label>
                <select
                  aria-describedby={errors.region ? 'register-region-error' : undefined}
                  aria-invalid={Boolean(errors.region)}
                  className={`form-select${errors.region ? ' is-invalid' : ''}`}
                  id="register-region"
                  name="region"
                  onChange={handleChange}
                  required
                  value={values.region}
                >
                  <option value="">Selecciona una región</option>
                  <option value={localRegion}>{localRegion}</option>
                </select>
                {errors.region && <div className="invalid-feedback d-block" id="register-region-error">{errors.region}</div>}
              </div>
            </div>
            <div className="col-md-6">
              <div className="studio-form-field">
                <label className="form-label" htmlFor="register-commune">Comuna</label>
                <select
                  aria-describedby={errors.commune ? 'register-commune-error' : undefined}
                  aria-invalid={Boolean(errors.commune)}
                  className={`form-select${errors.commune ? ' is-invalid' : ''}`}
                  disabled={!values.region}
                  id="register-commune"
                  name="commune"
                  onChange={handleChange}
                  required
                  value={values.commune}
                >
                  <option value="">Selecciona una comuna</option>
                  {localCommunes.map((commune) => <option key={commune} value={commune}>{commune}</option>)}
                </select>
                {errors.commune && <div className="invalid-feedback d-block" id="register-commune-error">{errors.commune}</div>}
              </div>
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
              Acepto los términos y condiciones.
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
          <button className="btn btn-brand studio-button" disabled={isSubmitting || isGoogleSubmitting} type="submit">
            {isSubmitting ? 'Creando cuenta…' : 'Crear cuenta'}
          </button>
        </Form>
        <GoogleAuthButton
          disabled={isSubmitting || isGoogleSubmitting}
          isSubmitting={isGoogleSubmitting}
          label="Registrarse con Google"
          onCredential={handleGoogleCredential}
          providerText="signup_with"
        />
        <p className="account-form-footnote">
          ¿Ya tienes cuenta? <Link to="/account/login">Ir a iniciar sesión</Link>
        </p>
      </section>
    </div>
  )
}
