import { useState } from 'react'
import { Link } from 'react-router-dom'
import { StorePageHeading } from '../../components/StorePageHeading.jsx'
import { Alert } from '../../components/ui/Alert.jsx'
import { Form } from '../../components/ui/Form.jsx'
import { FormField } from '../../components/ui/FormField.jsx'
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
  const [demoNotice, setDemoNotice] = useState(false)

  function handleChange(event) {
    const { name, value, checked, type } = event.target
    setValues((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
    setDemoNotice(false)
  }

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateRegistration(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setDemoNotice(false)
      return
    }

    setValues((current) => ({ ...current, password: '', confirmPassword: '' }))
    setDemoNotice(true)
  }

  return (
    <div className="content-container store-page-content account-page">
      <StorePageHeading
        eyebrow="Bienvenida"
        title="Crear una cuenta"
        description="Completa los datos de muestra para probar las validaciones del formulario."
      />
      <section className="account-form-card">
        <Alert variant="light">
          Demostración: no se creará una cuenta ni se enviarán o guardarán contraseñas. Los términos definitivos se definirán con el backend.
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
          {demoNotice && (
            <Alert variant="info">
              No se registró una cuenta. Los campos de contraseña se limpiaron y ningún dato se envió o guardó.
            </Alert>
          )}
          <button className="btn btn-brand studio-button" type="submit">Probar registro</button>
        </Form>
        <p className="account-form-footnote">
          ¿Ya tienes cuenta? <Link to="/account/login">Ir a iniciar sesión</Link>
        </p>
      </section>
    </div>
  )
}
