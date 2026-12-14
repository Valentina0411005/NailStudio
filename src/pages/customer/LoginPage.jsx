import { useCallback, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { StorePageHeading } from '../../components/StorePageHeading.jsx'
import { Alert } from '../../components/ui/Alert.jsx'
import { Form } from '../../components/ui/Form.jsx'
import { FormField } from '../../components/ui/FormField.jsx'
import { GoogleAuthButton } from '../../components/GoogleAuthButton.jsx'
import { authRepository } from '../../services/authRepository.js'
import { apiConfig } from '../../services/apiConfig.js'
import { validateLogin } from '../../utils/customerValidation.js'
import { getPostLoginDestination } from '../../utils/postLoginDestination.js'
import { useAuthSession } from '../../hooks/useAuthSession.js'

const initialValues = { email: '', password: '' }

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const authSession = useAuthSession()
  const setSessionUser = authSession?.setUser
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [feedback, setFeedback] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
    setFeedback(null)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateLogin(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      return
    }

    setIsSubmitting(true)
    let authenticated = false
    try {
      const user = await authRepository.login(values)
      setSessionUser?.(user)
      authenticated = true
    } catch (error) {
      setFeedback({ variant: 'danger', message: error.message })
    } finally {
      setValues((current) => ({ ...current, password: '' }))
      setIsSubmitting(false)
    }
    if (authenticated) {
      navigate(getPostLoginDestination(location.state?.from), { replace: true })
    }
  }

  const handleGoogleCredential = useCallback(async (response) => {
    setFeedback(null)
    setIsGoogleSubmitting(true)
    try {
      const user = await authRepository.continueWithGoogle(response)
      setSessionUser?.(user)
      navigate(getPostLoginDestination(location.state?.from), { replace: true })
    } catch (error) {
      setFeedback({ variant: 'danger', message: error.message })
    } finally {
      setIsGoogleSubmitting(false)
    }
  }, [location.state, navigate, setSessionUser])

  return (
    <div className="content-container store-page-content account-page">
      <StorePageHeading
        eyebrow="Tu espacio NailStudio"
        title="Iniciar sesión"
        description="Ingresa a tu cuenta de NailStudio."
      />
      <section className="account-form-card">
        {location.state?.from && (
          <Alert className="reservation-login-alert" variant="info">
            Inicia sesión para continuar con tu reserva.
          </Alert>
        )}
        <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
          <FormField
            autoComplete="off"
            error={errors.email}
            id="login-email"
            label="Correo electrónico"
            name="email"
            onChange={handleChange}
            required
            type="email"
            value={values.email}
          />
          <FormField
            autoComplete="off"
            error={errors.password}
            id="login-password"
            label="Contraseña"
            name="password"
            onChange={handleChange}
            required
            type="password"
            value={values.password}
          />
          {feedback && <Alert variant={feedback.variant}>{feedback.message}</Alert>}
          <button className="btn btn-brand studio-button" disabled={isSubmitting || isGoogleSubmitting} type="submit">
            {isSubmitting ? 'Ingresando…' : 'Iniciar sesión'}
          </button>
        </Form>
        {apiConfig.dataSource !== 'rest' && (
          <GoogleAuthButton
            disabled={isSubmitting || isGoogleSubmitting}
            isSubmitting={isGoogleSubmitting}
            label="Ingresar con Google"
            onCredential={handleGoogleCredential}
          />
        )}
        <nav className="account-form-links" aria-label="Opciones de cuenta">
          <Link to="/account/recovery">¿Olvidaste tu contraseña?</Link>
          <Link
            to="/account/register"
            state={location.state?.from ? { from: location.state.from } : undefined}
          >
            Crea tu cuenta
          </Link>
        </nav>
      </section>
    </div>
  )
}
