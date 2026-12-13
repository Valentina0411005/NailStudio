import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { StorePageHeading } from '../../components/StorePageHeading.jsx'
import { Alert } from '../../components/ui/Alert.jsx'
import { Form } from '../../components/ui/Form.jsx'
import { FormField } from '../../components/ui/FormField.jsx'
import { authRepository } from '../../services/authRepository.js'

export function PasswordResetPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (!token) {
      setFeedback({ variant: 'danger', message: 'El enlace de recuperación no contiene un token válido.' })
      return
    }
    if (password.length < 4 || password.length > 10) {
      setFeedback({ variant: 'danger', message: 'La contraseña debe tener entre 4 y 10 caracteres.' })
      return
    }
    if (password !== confirmation) {
      setFeedback({ variant: 'danger', message: 'Las contraseñas no coinciden.' })
      return
    }

    setFeedback(null)
    setIsSubmitting(true)
    try {
      await authRepository.resetPassword({ token, password })
      setPassword('')
      setConfirmation('')
      setFeedback({ variant: 'success', message: 'Tu contraseña fue actualizada. Ya puedes iniciar sesión.' })
    } catch (error) {
      setFeedback({ variant: 'danger', message: error.message })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="content-container store-page-content account-page">
      <StorePageHeading eyebrow="Acceso a tu cuenta" title="Crear nueva contraseña" />
      <section className="account-form-card">
        <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
          <FormField
            autoComplete="new-password"
            id="reset-password"
            label="Nueva contraseña"
            maxLength={10}
            minLength={4}
            onChange={(event) => setPassword(event.target.value)}
            required
            type="password"
            value={password}
          />
          <FormField
            autoComplete="new-password"
            id="reset-password-confirmation"
            label="Confirmar contraseña"
            maxLength={10}
            minLength={4}
            onChange={(event) => setConfirmation(event.target.value)}
            required
            type="password"
            value={confirmation}
          />
          {feedback && <Alert variant={feedback.variant}>{feedback.message}</Alert>}
          {feedback?.variant === 'success' ? (
            <Link className="btn btn-brand studio-button" to="/account/login">Ir a iniciar sesión</Link>
          ) : (
            <button className="btn btn-brand studio-button" disabled={isSubmitting} type="submit">
              {isSubmitting ? 'Actualizando...' : 'Guardar contraseña'}
            </button>
          )}
        </Form>
      </section>
    </div>
  )
}
