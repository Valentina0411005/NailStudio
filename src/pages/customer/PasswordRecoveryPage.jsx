import { useState } from 'react'
import { Link } from 'react-router-dom'
import { StorePageHeading } from '../../components/StorePageHeading.jsx'
import { Alert } from '../../components/ui/Alert.jsx'
import { Form } from '../../components/ui/Form.jsx'
import { FormField } from '../../components/ui/FormField.jsx'
import { authRepository } from '../../services/authRepository.js'
import { validatePasswordRecovery } from '../../utils/customerValidation.js'

export function PasswordRecoveryPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const errors = validatePasswordRecovery({ email })
    setError(errors.email || '')
    setFeedback(null)
    if (Object.keys(errors).length > 0) return

    setIsSubmitting(true)
    try {
      await authRepository.requestPasswordReset({ email })
      setFeedback({
        variant: 'success',
        message: 'Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.',
      })
    } catch (requestError) {
      setFeedback({ variant: 'danger', message: requestError.message })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="content-container store-page-content account-page">
      <StorePageHeading
        eyebrow="Acceso a tu cuenta"
        title="Recuperar contraseña"
        description="Te enviaremos un enlace temporal para crear una nueva contraseña."
      />
      <section className="account-form-card">
        <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
          <FormField
            autoComplete="off"
            error={error}
            id="recovery-email"
            label="Correo electrónico"
            name="email"
            onChange={(event) => {
              setEmail(event.target.value)
              setError('')
              setFeedback(null)
            }}
            required
            type="email"
            value={email}
          />
          {feedback && <Alert variant={feedback.variant}>{feedback.message}</Alert>}
          <button className="btn btn-brand studio-button" disabled={isSubmitting} type="submit">
            {isSubmitting ? 'Enviando…' : 'Enviar enlace de recuperación'}
          </button>
        </Form>
        <p className="account-form-footnote"><Link to="/account/login">Volver a iniciar sesión</Link></p>
      </section>
    </div>
  )
}
