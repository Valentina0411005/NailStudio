import { useState } from 'react'
import { ErrorState } from '../../components/ErrorState.jsx'
import { FormField } from '../../components/ui/FormField.jsx'
import { Form } from '../../components/ui/Form.jsx'
import { Alert } from '../../components/ui/Alert.jsx'
import { StorePageHeading } from '../../components/StorePageHeading.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { siteConfig } from '../../data/siteConfig.js'
import { contactRepository } from '../../services/contactRepository.js'
import { apiConfig } from '../../services/apiConfig.js'
import { validateContactMessage } from '../../utils/customerValidation.js'

const initialValues = {
  name: '',
  email: '',
  phone: '',
  subject: '',
  message: '',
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
    const nextErrors = validateContactMessage(values, { requirePhone: apiConfig.dataSource === 'rest' })
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setStatus({ kind: 'invalid', error: null, receipt: null })
      return
    }

    setStatus({ kind: 'submitting', error: null, receipt: null })
    try {
      const receipt = await contactRepository.submit({
        name: values.name.trim(),
        email: values.email.trim(),
        ...(apiConfig.dataSource === 'rest' ? { phone: values.phone.trim() } : {}),
        subject: values.subject.trim(),
        message: values.message.trim(),
      })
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
        description="Escríbenos tus consultas."
      />
      <div className="contact-page-grid">
        <Card className="contact-form-card">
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
            {apiConfig.dataSource === 'rest' && (
              <FormField
                autoComplete="tel"
                error={errors.phone}
                id="contact-phone"
                label="Teléfono"
                name="phone"
                onChange={handleChange}
                required
                type="tel"
                value={values.phone}
              />
            )}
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
                Mensaje registrado (referencia {status.receipt.id}).
              </Alert>
            )}
            {status.kind === 'error' && <ErrorState error={status.error} />}
            <button className="btn btn-brand studio-button" disabled={status.kind === 'submitting'} type="submit">
              {status.kind === 'submitting' ? 'Procesando...' : 'Enviar mensaje'}
            </button>
          </Form>
        </Card>

        <aside className="contact-details">
          <h2>Información de contacto</h2>
          <Card className="contact-detail-card">
            <h3>Escríbenos o llámanos</h3>
            <a href={`mailto:${siteConfig.contact.email}`}>{siteConfig.contact.email}</a>
            <a href={`tel:${siteConfig.contact.phoneLink}`}>{siteConfig.contact.phone}</a>
          </Card>
          <Card className="contact-detail-card">
            <h3>Horarios de atención</h3>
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
