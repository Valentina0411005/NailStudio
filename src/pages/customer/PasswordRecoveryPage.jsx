import { useState } from 'react'
import { Link } from 'react-router-dom'
import { StorePageHeading } from '../../components/StorePageHeading.jsx'
import { Form } from '../../components/ui/Form.jsx'
import { FormField } from '../../components/ui/FormField.jsx'
import { validatePasswordRecovery } from '../../utils/customerValidation.js'

export function PasswordRecoveryPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    const errors = validatePasswordRecovery({ email })
    setError(errors.email || '')
  }

  return (
    <div className="content-container store-page-content account-page">
      <StorePageHeading
        eyebrow="Acceso a tu cuenta"
        title="Recuperar contraseña"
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
            }}
            required
            type="email"
            value={email}
          />
          <button className="btn btn-brand studio-button" type="submit">Validar correo</button>
        </Form>
        <p className="account-form-footnote"><Link to="/account/login">Volver a iniciar sesión</Link></p>
      </section>
    </div>
  )
}
