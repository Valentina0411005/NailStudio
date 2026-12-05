import { useState } from 'react'
import { Link } from 'react-router-dom'
import { StorePageHeading } from '../../components/StorePageHeading.jsx'
import { Alert } from '../../components/ui/Alert.jsx'
import { Form } from '../../components/ui/Form.jsx'
import { FormField } from '../../components/ui/FormField.jsx'
import { validateLogin } from '../../utils/customerValidation.js'

const initialValues = { email: '', password: '' }

export function LoginPage() {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [showUnavailable, setShowUnavailable] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
    setShowUnavailable(false)
  }

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateLogin(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setShowUnavailable(false)
      return
    }

    setValues((current) => ({ ...current, password: '' }))
    setShowUnavailable(true)
  }

  return (
    <div className="content-container store-page-content account-page">
      <StorePageHeading
        eyebrow="Tu espacio NailStudio"
        title="Iniciar sesión"
        description="El acceso de clientes estará disponible cuando se integre el backend."
      />
      <section className="account-form-card">
        <Alert variant="light">
          Demostración: este formulario solo valida los campos. No autentica, transmite ni almacena credenciales.
        </Alert>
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
          {showUnavailable && (
            <Alert variant="info">
              El inicio de sesión no está conectado. No se creó una sesión y la contraseña se eliminó del formulario.
            </Alert>
          )}
          <button className="btn btn-brand studio-button" type="submit">Probar validación</button>
        </Form>
        <nav className="account-form-links" aria-label="Opciones de cuenta">
          <Link to="/account/recovery">¿Olvidaste tu contraseña?</Link>
          <Link to="/account/register">Abrir formulario de registro</Link>
          <Link to="/account/profile">Ver perfil y reservas de ejemplo</Link>
        </nav>
      </section>
    </div>
  )
}
