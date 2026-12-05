import { useState } from 'react'
import { Link } from 'react-router-dom'
import { StorePageHeading } from '../../components/StorePageHeading.jsx'
import { Alert } from '../../components/ui/Alert.jsx'
import { Form } from '../../components/ui/Form.jsx'
import { FormField } from '../../components/ui/FormField.jsx'
import { validatePasswordRecovery } from '../../utils/customerValidation.js'

export function PasswordRecoveryPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [showNotice, setShowNotice] = useState(false)

  function handleSubmit(event) {
    event.preventDefault()
    const errors = validatePasswordRecovery({ email })
    setError(errors.email || '')
    setShowNotice(!errors.email)
  }

  return (
    <div className="content-container store-page-content account-page">
      <StorePageHeading
        eyebrow="Acceso a tu cuenta"
        title="Recuperar contraseña"
        description="La recuperación estará disponible cuando se conecte el servicio de autenticación."
      />
      <section className="account-form-card">
        <Alert variant="light">
          Demostración: esta pantalla valida el correo, pero no busca cuentas ni envía mensajes.
        </Alert>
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
              setShowNotice(false)
            }}
            required
            type="email"
            value={email}
          />
          {showNotice && (
            <Alert variant="info">
              No se envió una solicitud. La recuperación de cuenta requiere la integración del backend.
            </Alert>
          )}
          <button className="btn btn-brand studio-button" type="submit">Validar correo de ejemplo</button>
        </Form>
        <p className="account-form-footnote"><Link to="/account/login">Volver a iniciar sesión</Link></p>
      </section>
    </div>
  )
}
