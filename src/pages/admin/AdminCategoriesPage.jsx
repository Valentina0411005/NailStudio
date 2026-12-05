import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { AdminFeedback } from '../../components/admin/AdminFeedback.jsx'
import { AdminPageHeader } from '../../components/admin/AdminPageHeader.jsx'
import { Alert } from '../../components/ui/Alert.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Modal } from '../../components/ui/Modal.jsx'
import { useAsyncData } from '../../hooks/useAsyncData.js'
import { categoryRepository } from '../../services/categoryRepository.js'
import { serviceRepository } from '../../services/serviceRepository.js'

export function AdminCategoriesPage() {
  const [deleteId, setDeleteId] = useState(null)
  const [actionError, setActionError] = useState('')
  const loadData = useCallback(
    () => Promise.all([categoryRepository.getAll(), serviceRepository.getAll({ includeInactive: true })]),
    [],
  )
  const { data, isLoading, error, reload } = useAsyncData(loadData)
  const categories = data?.[0] || []
  const services = data?.[1] || []

  async function deleteCategory() {
    setActionError('')
    try {
      const result = await categoryRepository.delete(deleteId)
      if (!result.deleted) {
        if (result.reason === 'in-use') {
          throw new Error('No se puede eliminar esta categoría porque tiene servicios asociados.')
        }
        throw new Error('No se encontró la categoría seleccionada.')
      }
      setDeleteId(null)
      reload()
    } catch (requestError) {
      setActionError(requestError.message)
    }
  }

  return (
    <>
      <AdminPageHeader
        title="Categorías"
        description="Organiza los servicios. Las categorías con servicios asociados no se pueden eliminar."
        action={<Link className="btn btn-brand studio-button" to="/admin/categories/new">Crear categoría</Link>}
      />
      <AdminFeedback isLoading={isLoading} error={error} actionError={deleteId ? '' : actionError}>
        {categories.length === 0 ? (
          <p className="admin-empty-message">Todavía no hay categorías registradas.</p>
        ) : (
          <div className="table-responsive admin-table-wrap">
            <table className="table admin-table align-middle">
              <thead>
                <tr>
                  <th scope="col">Categoría</th>
                  <th scope="col">Descripción</th>
                  <th scope="col">Servicios asociados</th>
                  <th scope="col"><span className="visually-hidden">Acciones</span></th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => {
                  const serviceCount = services.filter((service) => service.categoryId === category.id).length
                  return (
                    <tr key={category.id}>
                      <td><span className="admin-table-primary">{category.name}</span></td>
                      <td>{category.description}</td>
                      <td>{serviceCount}</td>
                      <td>
                        <div className="admin-table-actions">
                          <Link className="admin-text-action" to={`/admin/categories/${category.id}/edit`}>Editar</Link>
                          <Button variant="outline-brand" className="admin-small-button" onClick={() => setDeleteId(category.id)}>Eliminar</Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </AdminFeedback>
      <Modal open={Boolean(deleteId)} title="Eliminar categoría" onClose={() => setDeleteId(null)}>
        {actionError && <Alert variant="danger">{actionError}</Alert>}
        <p>La eliminación solo se completará si ningún servicio utiliza esta categoría.</p>
        <div className="admin-inline-actions">
          <Button variant="outline-brand" onClick={() => setDeleteId(null)}>Cancelar</Button>
          <Button onClick={deleteCategory}>Confirmar eliminación</Button>
        </div>
      </Modal>
    </>
  )
}
