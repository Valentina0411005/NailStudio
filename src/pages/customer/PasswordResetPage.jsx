import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { StorePageHeading } from '../../components/StorePageHeading.jsx'
import { Alert } from '../../components/ui/Alert.jsx'
import { Form } from '../../components/ui/Form.jsx'
import { FormField } from '../../components/ui/FormField.jsx'
import { authRepository } from '../../services/authRepository.js'
import { validatePasswordReset } from '../../utils/customerValidation.js'

export function PasswordResetPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''
  const [values, setValues] = useState({ password: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})
  const [feedback, setFeedback] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
    setFeedback(null)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validatePasswordReset(values)
    setErrors(nextErrors)
    setFeedback(null)
    if (!token) {
      setFeedback({
        variant: 'danger',
        message: 'El enlace no es válido. Solicita uno nuevo para recuperar tu contraseña.',
      })
      return
    }
    if (Object.keys(nextErrors).length > 0) return

    setIsSubmitting(true)
    try {
      await authRepository.resetPassword({ token, password: values.password })
      setValues({ password: '', confirmPassword: '' })
      setFeedback({ variant: 'success', message: 'Tu contraseña fue actualizada. Ya puedes iniciar sesión.' })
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
        title="Crear nueva contraseña"
        description="Elige una contraseña de 4 a 10 caracteres."
      />
      <section className="account-form-card">
        {!token && (
          <Alert variant="danger">
            El enlace no es válido. <Link to="/account/recovery">Solicita uno nuevo</Link>.
          </Alert>
        )}
        {feedback?.variant === 'success' ? (
          <>
            <Alert variant={feedback.variant}>{feedback.message}</Alert>
            <p className="account-form-footnote"><Link to="/account/login">Ir a iniciar sesión</Link></p>
          </>
        ) : token && (
          <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
            <FormField
              autoComplete="new-password"
              error={errors.password}
              id="reset-password"
              label="Nueva contraseña"
              name="password"
              onChange={handleChange}
              required
              type="password"
              value={values.password}
            />
            <FormField
              autoComplete="new-password"
              error={errors.confirmPassword}
              id="reset-confirm-password"
              label="Confirma la nueva contraseña"
              name="confirmPassword"
              onChange={handleChange}
              required
              type="password"
              value={values.confirmPassword}
            />
            {feedback && <Alert variant={feedback.variant}>{feedback.message}</Alert>}
            {feedback?.variant === 'danger' && (
              <p className="account-form-footnote">
                <Link to="/account/recovery">Solicitar otro enlace de recuperación</Link>
              </p>
            )}
            <button className="btn btn-brand studio-button" disabled={isSubmitting} type="submit">
              {isSubmitting ? 'Actualizando…' : 'Guardar nueva contraseña'}
            </button>
          </Form>
        )}
      </section>
    </div>
  )
}
