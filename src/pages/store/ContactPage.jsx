import { useState } from 'react'
import { ErrorState } from '../../components/ErrorState.jsx'
import { FormField } from '../../components/ui/FormField.jsx'
import { Form } from '../../components/ui/Form.jsx'
import { Alert } from '../../components/ui/Alert.jsx'
import { StorePageHeading } from '../../components/StorePageHeading.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { siteConfig } from '../../data/siteConfig.js'
import { contactRepository } from '../../services/contactRepository.js'

const initialValues = {
  name: '',
  email: '',
  subject: '',
  message: '',
}

function validate(values) {
  const errors = {}
  if (!values.name.trim()) errors.name = 'Ingresa tu nombre.'
  if (!values.email.trim()) {
    errors.email = 'Ingresa tu correo electrónico.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = 'Ingresa un correo electrónico válido.'
  }
  if (!values.subject.trim()) errors.subject = 'Ingresa un asunto.'
  if (!values.message.trim()) errors.message = 'Escribe tu mensaje.'
  else if (values.message.trim().length < 10) errors.message = 'El mensaje debe tener al menos 10 caracteres.'
  return errors
}

export function ContactPage() {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState({ kind: 'idle', error: null, receipt: null })

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
    if (status.kind !== 'idle') {
      setStatus({ kind: 'idle', error: null, receipt: null })
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setStatus({ kind: 'invalid', error: null, receipt: null })
      return
    }

    setStatus({ kind: 'submitting', error: null, receipt: null })
    try {
      const receipt = await contactRepository.submit(values)
      setStatus({ kind: 'success', error: null, receipt })
      setValues(initialValues)
      setErrors({})
    } catch (error) {
      setStatus({ kind: 'error', error, receipt: null })
    }
  }

  return (
    <div className="content-container store-page-content">
      <StorePageHeading
        eyebrow="Estamos para escucharte"
        title="Contacto"
        description="Escríbenos tus consultas. Este formulario funciona como demostración local y no envía datos a un servidor."
      />
      <div className="contact-page-grid">
        <Card className="contact-form-card">
          <div className="contact-demo-alert">
            <Alert variant="light">
              Simulación local: el mensaje solo permanece en memoria durante esta sesión y no se envía al backend.
            </Alert>
          </div>
          <Form noValidate onSubmit={handleSubmit}>
            <FormField
              autoComplete="name"
              error={errors.name}
              id="contact-name"
              label="Nombre"
              name="name"
              onChange={handleChange}
              required
              value={values.name}
            />
            <FormField
              autoComplete="email"
              error={errors.email}
              id="contact-email"
              label="Correo electrónico"
              name="email"
              onChange={handleChange}
              required
              type="email"
              value={values.email}
            />
            <FormField
              error={errors.subject}
              id="contact-subject"
              label="Asunto"
              name="subject"
              onChange={handleChange}
              required
              value={values.subject}
            />
            <div className="studio-form-field">
              <label className="form-label" htmlFor="contact-message">Mensaje</label>
              <textarea
                aria-describedby={errors.message ? 'contact-message-error' : undefined}
                aria-invalid={Boolean(errors.message)}
                className={`form-control${errors.message ? ' is-invalid' : ''}`}
                id="contact-message"
                minLength={10}
                name="message"
                onChange={handleChange}
                required
                rows="5"
                value={values.message}
              />
              {errors.message && (
                <div className="invalid-feedback d-block" id="contact-message-error">
                  {errors.message}
                </div>
              )}
            </div>
            {status.kind === 'invalid' && (
              <Alert variant="warning">Revisa los campos marcados antes de continuar.</Alert>
            )}
            {status.kind === 'success' && (
              <Alert variant="success">
                Mensaje registrado en esta demostración local (referencia {status.receipt.id}). No se envió a un servidor.
              </Alert>
            )}
            {status.kind === 'error' && <ErrorState error={status.error} />}
            <button className="btn btn-brand studio-button" disabled={status.kind === 'submitting'} type="submit">
              {status.kind === 'submitting' ? 'Procesando...' : 'Enviar mensaje de prueba'}
            </button>
          </Form>
        </Card>

        <aside className="contact-details">
          <h2>Información de ejemplo</h2>
          <p>Estos datos son demostrativos y se deben reemplazar por la información oficial del negocio.</p>
          <Card className="contact-detail-card">
            <h3>Escríbenos o llámanos</h3>
            <a href={`mailto:${siteConfig.contact.email}`}>{siteConfig.contact.email}</a>
            <a href={`tel:${siteConfig.contact.phoneLink}`}>{siteConfig.contact.phone}</a>
          </Card>
          <Card className="contact-detail-card">
            <h3>Horarios de atención de ejemplo</h3>
            <ul className="contact-hours">
              {siteConfig.openingHours.map((item) => (
                <li key={item.days}><span>{item.days}</span><span>{item.hours}</span></li>
              ))}
            </ul>
          </Card>
          <Card className="contact-detail-card">
            <h3>Redes sociales</h3>
            {siteConfig.socialLinks.length > 0 ? (
              <ul className="contact-social-links">
                {siteConfig.socialLinks.map((link) => (
                  <li key={link.label}>
                    <a href={link.href} rel="noreferrer" target="_blank">{link.label}</a>
                  </li>
                ))}
              </ul>
            ) : (
              <p>Los enlaces se habilitarán cuando se configuren las cuentas oficiales.</p>
            )}
          </Card>
        </aside>
      </div>
    </div>
  )
}
