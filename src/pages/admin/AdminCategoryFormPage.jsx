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
import { validateCategoryForm } from '../../utils/adminValidation.js'

export function AdminCategoryFormPage() {
  const { categoryId } = useParams()
  const isEditing = Boolean(categoryId)
  const navigate = useNavigate()
  const [draftValues, setDraftValues] = useState(null)
  const [actionError, setActionError] = useState('')
  const loadCategory = useCallback(
    () => categoryId ? categoryRepository.getById(categoryId) : Promise.resolve(null),
    [categoryId],
  )
  const { data: category, isLoading, error } = useAsyncData(loadCategory)
  const values = draftValues ?? (category
    ? { name: category.name, description: category.description }
    : { name: '', description: '' })

  function updateField(event) {
    const { name, value } = event.target
    setDraftValues((current) => ({ ...(current || values), [name]: value }))
  }

  async function submitCategory(event) {
    event.preventDefault()
    setActionError('')
    const validationError = validateCategoryForm(values)
    if (validationError) {
      setActionError(validationError)
      return
    }
    try {
      if (isEditing) {
        const updatedCategory = await categoryRepository.update(categoryId, values)
        await serviceRepository.updateCategoryName(categoryId, updatedCategory.name)
      } else {
        await categoryRepository.create(values)
      }
      navigate('/admin/categories')
    } catch (requestError) {
      setActionError(requestError.message)
    }
  }

  return (
    <>
      <AdminPageHeader
        title={isEditing ? 'Editar categoría' : 'Crear categoría'}
        description="Las categorías se mantienen en memoria durante esta ejecución."
      />
      {isLoading && <LoadingState />}
      {error && <Alert variant="danger">No se pudo cargar la categoría: {error.message}</Alert>}
      {isEditing && !isLoading && !error && !category && <Alert variant="danger">No se encontró la categoría solicitada.</Alert>}
      {(!isEditing || category) && !isLoading && !error && (
        <form className="admin-form-card" onSubmit={submitCategory} noValidate>
          {actionError && <Alert variant="danger">{actionError}</Alert>}
          <FormField id="category-name" name="name" label="Nombre" value={values.name} onChange={updateField} required />
          <div className="studio-form-field">
            <label className="form-label" htmlFor="category-description">Descripción</label>
            <textarea id="category-description" name="description" className="form-control" rows="4" value={values.description} onChange={updateField} required />
          </div>
          <div className="admin-inline-actions">
            <Button type="submit">{isEditing ? 'Guardar cambios' : 'Crear categoría'}</Button>
            <Link className="btn btn-outline-brand studio-button" to="/admin/categories">Cancelar</Link>
          </div>
        </form>
      )}
    </>
  )
}
