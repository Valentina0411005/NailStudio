import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AdminPageHeader } from '../../components/admin/AdminPageHeader.jsx'
import { Alert } from '../../components/ui/Alert.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { FormField } from '../../components/ui/FormField.jsx'
import { LoadingState } from '../../components/LoadingState.jsx'
import { useAsyncData } from '../../hooks/useAsyncData.js'
import { promotionRepository } from '../../services/promotionRepository.js'
import { serviceRepository } from '../../services/serviceRepository.js'
import { validatePromotionForm } from '../../utils/adminValidation.js'

const blankPromotion = {
  name: '',
  description: '',
  image: '',
  originalPrice: '',
  promotionalPrice: '',
  startDate: '',
  endDate: '',
  status: 'Activa',
  serviceDiscounts: {},
}

export function AdminPromotionFormPage() {
  const { promotionId } = useParams()
  const isEditing = Boolean(promotionId)
  const navigate = useNavigate()
  const [draftValues, setDraftValues] = useState(null)
  const [actionError, setActionError] = useState('')
  const loadFormData = useCallback(
    async () => {
      const [promotion, services] = await Promise.all([
        promotionId
          ? promotionRepository.getById(promotionId, { includeInactive: true })
          : Promise.resolve(null),
        serviceRepository.getAll(),
      ])
      return { promotion, services }
    },
    [promotionId],
  )
  const { data, isLoading, error } = useAsyncData(loadFormData)
  const promotion = data?.promotion
  const services = data?.services || []
  const values = draftValues ?? (promotion
    ? {
        ...promotion,
        originalPrice: String(promotion.originalPrice),
        promotionalPrice: String(promotion.promotionalPrice),
        serviceDiscounts: promotion.serviceDiscounts || {},
      }
    : blankPromotion)

  function updateField(event) {
    const { name, value } = event.target
    setDraftValues((current) => ({ ...(current || values), [name]: value }))
  }

  function updateServiceDiscount(serviceId, discountPercent) {
    setDraftValues((current) => {
      const next = { ...(current || values), serviceDiscounts: { ...values.serviceDiscounts } }
      if (discountPercent === null) {
        delete next.serviceDiscounts[serviceId]
      } else {
        next.serviceDiscounts[serviceId] = discountPercent
      }
      return next
    })
  }

  async function submitPromotion(event) {
    event.preventDefault()
    setActionError('')
    const originalPrice = Number(values.originalPrice)
    const promotionalPrice = Number(values.promotionalPrice)
    const validationError = validatePromotionForm(values)
    if (validationError) {
      setActionError(validationError)
      return
    }

    const promotionData = {
      name: values.name.trim(),
      description: values.description.trim(),
      image: values.image.trim(),
      originalPrice,
      promotionalPrice,
      discountPercent: Math.round((1 - promotionalPrice / originalPrice) * 100),
      startDate: values.startDate,
      endDate: values.endDate,
      status: values.status,
      serviceDiscounts: values.serviceDiscounts,
    }
    try {
      if (isEditing) await promotionRepository.update(promotionId, promotionData)
      else await promotionRepository.create(promotionData)
      navigate('/admin/promotions')
    } catch (requestError) {
      setActionError(requestError.message)
    }
  }

  return (
    <>
      <AdminPageHeader
        title={isEditing ? 'Editar promoción' : 'Crear promoción'}
      />
      {isLoading && <LoadingState />}
      {error && <Alert variant="danger">No se pudo cargar la promoción: {error.message}</Alert>}
      {isEditing && !isLoading && !error && !promotion && <Alert variant="danger">No se encontró la promoción solicitada.</Alert>}
      {(!isEditing || promotion) && !isLoading && !error && (
        <form className="admin-form-card" onSubmit={submitPromotion} noValidate>
          {actionError && <Alert variant="danger">{actionError}</Alert>}
          <div className="admin-form-grid">
            <FormField id="promotion-name" name="name" label="Nombre" value={values.name} onChange={updateField} required />
            <FormField id="promotion-image" name="image" label="Fotografía (URL o ruta)" value={values.image} onChange={updateField} required />
            <FormField id="promotion-original-price" name="originalPrice" label="Precio original de referencia (CLP)" type="number" min="1" step="1" value={values.originalPrice} onChange={updateField} required />
            <FormField id="promotion-price" name="promotionalPrice" label="Precio promocional de referencia (CLP)" type="number" min="1" step="1" value={values.promotionalPrice} onChange={updateField} required />
            <FormField id="promotion-start" name="startDate" label="Fecha de inicio" type="date" value={values.startDate} onChange={updateField} required />
            <FormField id="promotion-end" name="endDate" label="Fecha de término" type="date" value={values.endDate} onChange={updateField} required />
            <div className="studio-form-field">
              <label className="form-label" htmlFor="promotion-status">Estado</label>
              <select id="promotion-status" name="status" className="form-select" value={values.status} onChange={updateField}>
                <option value="Activa">Activa</option>
                <option value="Inactiva">Inactiva</option>
              </select>
            </div>
          </div>
          <p className="form-text">
            Estos precios son solo referenciales; el cobro se calcula con el precio y descuento del servicio elegido.
          </p>
          <fieldset className="studio-form-field">
            <legend className="form-label">Servicios incluidos y descuento</legend>
            <p className="form-text">
              El cliente elige uno de estos servicios. El cobro usa su precio de catálogo y el descuento indicado aquí.
            </p>
            <div className="promotion-service-options">
              {services.filter((service) => service.status !== 'Inactivo').map((service) => {
                const discountPercent = values.serviceDiscounts[service.id]
                return (
                  <div className="promotion-service-option" key={service.id}>
                    <label>
                      <input
                        checked={discountPercent !== undefined}
                        onChange={(event) => updateServiceDiscount(
                          service.id,
                          event.target.checked ? 5 : null,
                        )}
                        type="checkbox"
                      />
                      {service.name}
                    </label>
                    {discountPercent !== undefined && (
                      <select
                        aria-label={`Descuento de ${service.name}`}
                        className="form-select"
                        onChange={(event) => updateServiceDiscount(service.id, Number(event.target.value))}
                        value={discountPercent}
                      >
                        {[5, 15, 20].map((percent) => (
                          <option key={percent} value={percent}>{percent}%</option>
                        ))}
                      </select>
                    )}
                  </div>
                )
              })}
            </div>
          </fieldset>
          <div className="studio-form-field">
            <label className="form-label" htmlFor="promotion-description">Descripción</label>
            <textarea id="promotion-description" name="description" className="form-control" rows="3" value={values.description} onChange={updateField} required />
          </div>
          <div className="admin-inline-actions">
            <Button type="submit">{isEditing ? 'Guardar cambios' : 'Crear promoción'}</Button>
            <Link className="btn btn-outline-brand studio-button" to="/admin/promotions">Cancelar</Link>
          </div>
        </form>
      )}
    </>
  )
}
