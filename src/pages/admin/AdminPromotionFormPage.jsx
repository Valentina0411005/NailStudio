import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AdminPageHeader } from '../../components/admin/AdminPageHeader.jsx'
import { Alert } from '../../components/ui/Alert.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { FormField } from '../../components/ui/FormField.jsx'
import { LoadingState } from '../../components/LoadingState.jsx'
import { useAsyncData } from '../../hooks/useAsyncData.js'
import { promotionRepository } from '../../services/promotionRepository.js'

const blankPromotion = {
  name: '',
  description: '',
  image: '',
  originalPrice: '',
  promotionalPrice: '',
  startDate: '',
  endDate: '',
  status: 'Activa',
}

export function AdminPromotionFormPage() {
  const { promotionId } = useParams()
  const isEditing = Boolean(promotionId)
  const navigate = useNavigate()
  const [draftValues, setDraftValues] = useState(null)
  const [actionError, setActionError] = useState('')
  const loadPromotion = useCallback(
    () => promotionId
      ? promotionRepository.getById(promotionId, { includeInactive: true })
      : Promise.resolve(null),
    [promotionId],
  )
  const { data: promotion, isLoading, error } = useAsyncData(loadPromotion)
  const values = draftValues ?? (promotion
    ? {
        ...promotion,
        originalPrice: String(promotion.originalPrice),
        promotionalPrice: String(promotion.promotionalPrice),
      }
    : blankPromotion)

  function updateField(event) {
    const { name, value } = event.target
    setDraftValues((current) => ({ ...(current || values), [name]: value }))
  }

  async function submitPromotion(event) {
    event.preventDefault()
    setActionError('')
    const originalPrice = Number(values.originalPrice)
    const promotionalPrice = Number(values.promotionalPrice)
    if (!values.name.trim() || !values.description.trim() || !values.image.trim()) {
      setActionError('Completa el nombre, la descripción y la fotografía de la promoción.')
      return
    }
    if (!Number.isFinite(originalPrice) || !Number.isFinite(promotionalPrice) || promotionalPrice <= 0 || promotionalPrice >= originalPrice) {
      setActionError('El precio promocional debe ser positivo y menor que el precio original.')
      return
    }
    if (!values.startDate || !values.endDate || values.startDate > values.endDate) {
      setActionError('Selecciona fechas válidas y asegúrate de que el término no sea anterior al inicio.')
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
        description="Precios y fechas de ejemplo; no se aplican cobros ni descuentos reales."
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
            <FormField id="promotion-original-price" name="originalPrice" label="Precio original (CLP)" type="number" min="1" step="1" value={values.originalPrice} onChange={updateField} required />
            <FormField id="promotion-price" name="promotionalPrice" label="Precio promocional (CLP)" type="number" min="1" step="1" value={values.promotionalPrice} onChange={updateField} required />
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
