import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AdminPageHeader } from '../../components/admin/AdminPageHeader.jsx'
import { Alert } from '../../components/ui/Alert.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { FormField } from '../../components/ui/FormField.jsx'
import { LoadingState } from '../../components/LoadingState.jsx'
import { useAsyncData } from '../../hooks/useAsyncData.js'
import { categoryRepository } from '../../services/categoryRepository.js'
import { serviceRepository } from '../../services/serviceRepository.js'

const blankService = {
  name: '',
  description: '',
  fullDescription: '',
  categoryId: '',
  price: '',
  durationMinutes: '',
  image: '',
  features: '',
  status: 'Disponible',
}

export function AdminServiceFormPage() {
  const { serviceId } = useParams()
  const navigate = useNavigate()
  const isEditing = Boolean(serviceId)
  const [draftValues, setDraftValues] = useState(null)
  const [actionError, setActionError] = useState('')
  const loadData = useCallback(async () => {
    const [categories, service] = await Promise.all([
      categoryRepository.getAll(),
      serviceId ? serviceRepository.getById(serviceId, { includeInactive: true }) : Promise.resolve(null),
    ])
    return { categories, service }
  }, [serviceId])
  const { data, isLoading, error } = useAsyncData(loadData)
  const categories = data?.categories || []
  const values = draftValues ?? (
    data?.service
      ? {
          ...data.service,
          price: String(data.service.price),
          durationMinutes: String(data.service.durationMinutes),
          features: data.service.features.join(', '),
        }
      : { ...blankService, categoryId: categories[0]?.id || '' }
  )

  function updateField(event) {
    const { name, value } = event.target
    setDraftValues((current) => ({ ...(current || values), [name]: value }))
  }

  async function submitService(event) {
    event.preventDefault()
    setActionError('')
    const category = categories.find((item) => item.id === values.categoryId)
    const price = Number(values.price)
    const durationMinutes = Number(values.durationMinutes)
    if (!values.name.trim() || !values.description.trim() || !values.fullDescription.trim() || !values.image.trim()) {
      setActionError('Completa el nombre, las descripciones y la fotografía del servicio.')
      return
    }
    if (!category) {
      setActionError('Selecciona una categoría válida.')
      return
    }
    if (!Number.isFinite(price) || price <= 0 || !Number.isInteger(durationMinutes) || durationMinutes <= 0) {
      setActionError('El precio y la duración deben ser valores positivos; la duración debe expresarse en minutos enteros.')
      return
    }

    const serviceData = {
      name: values.name.trim(),
      description: values.description.trim(),
      fullDescription: values.fullDescription.trim(),
      categoryId: category.id,
      categoryName: category.name,
      price,
      durationMinutes,
      image: values.image.trim(),
      features: values.features.split(',').map((feature) => feature.trim()).filter(Boolean),
      status: values.status,
    }
    try {
      if (isEditing) await serviceRepository.update(serviceId, serviceData)
      else await serviceRepository.create(serviceData)
      navigate('/admin/services')
    } catch (requestError) {
      setActionError(requestError.message)
    }
  }

  return (
    <>
      <AdminPageHeader
        title={isEditing ? 'Editar servicio' : 'Crear servicio'}
        description="Los cambios se mantienen en memoria y no se envían a un servidor."
      />
      {isLoading && <LoadingState />}
      {error && <Alert variant="danger">No se pudieron cargar los datos: {error.message}</Alert>}
      {data && isEditing && !data.service && (
        <Alert variant="danger">No se encontró el servicio solicitado.</Alert>
      )}
      {data && categories.length === 0 && (
        <Alert variant="warning">Crea una categoría antes de registrar servicios.</Alert>
      )}
      {data && (!isEditing || data.service) && categories.length > 0 && (
        <form className="admin-form-card" onSubmit={submitService} noValidate>
          {actionError && <Alert variant="danger">{actionError}</Alert>}
          <div className="admin-form-grid">
            <FormField id="service-name" name="name" label="Nombre" value={values.name} onChange={updateField} required />
            <div className="studio-form-field">
              <label className="form-label" htmlFor="service-category">Categoría</label>
              <select id="service-category" name="categoryId" className="form-select" value={values.categoryId} onChange={updateField} required>
                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select>
            </div>
            <FormField id="service-price" name="price" label="Precio demostrativo (CLP)" type="number" min="1" step="1" value={values.price} onChange={updateField} required />
            <FormField id="service-duration" name="durationMinutes" label="Duración estimada (minutos)" type="number" min="1" step="1" value={values.durationMinutes} onChange={updateField} required />
            <FormField
              id="service-image"
              name="image"
              label="Fotografía (URL o ruta)"
              helpText="Se muestra como imagen de referencia; no se carga a ningún servidor."
              value={values.image}
              onChange={updateField}
              required
            />
            <div className="studio-form-field">
              <label className="form-label" htmlFor="service-status">Estado</label>
              <select id="service-status" name="status" className="form-select" value={values.status} onChange={updateField}>
                <option value="Disponible">Activo</option>
                <option value="Inactivo">Inactivo</option>
              </select>
            </div>
          </div>
          <div className="studio-form-field">
            <label className="form-label" htmlFor="service-description">Descripción breve</label>
            <textarea id="service-description" name="description" className="form-control" rows="2" value={values.description} onChange={updateField} required />
          </div>
          <div className="studio-form-field">
            <label className="form-label" htmlFor="service-full-description">Descripción completa</label>
            <textarea id="service-full-description" name="fullDescription" className="form-control" rows="4" value={values.fullDescription} onChange={updateField} required />
          </div>
          <div className="studio-form-field">
            <label className="form-label" htmlFor="service-features">Características</label>
            <input id="service-features" name="features" className="form-control" value={values.features} onChange={updateField} placeholder="Separadas por coma" />
          </div>
          {values.image && (
            <img className="admin-form-image-preview" src={values.image} alt="Vista previa de la fotografía del servicio" />
          )}
          <div className="admin-inline-actions">
            <Button type="submit">{isEditing ? 'Guardar cambios' : 'Crear servicio'}</Button>
            <Link className="btn btn-outline-brand studio-button" to="/admin/services">Cancelar</Link>
          </div>
        </form>
      )}
    </>
  )
}
