import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { AdminFeedback } from '../../components/admin/AdminFeedback.jsx'
import { AdminPageHeader } from '../../components/admin/AdminPageHeader.jsx'
import { Alert } from '../../components/ui/Alert.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Modal } from '../../components/ui/Modal.jsx'
import { StatusBadge } from '../../components/ui/StatusBadge.jsx'
import { useAdminRole } from '../../hooks/useAdminRole.js'
import { useAsyncData } from '../../hooks/useAsyncData.js'
import { categoryRepository } from '../../services/categoryRepository.js'
import { serviceRepository } from '../../services/serviceRepository.js'
import { apiConfig } from '../../services/apiConfig.js'
import { formatAdminCurrency, getAdminStatusVariant } from '../../utils/adminFormatters.js'

export function AdminServicesPage() {
  const { role } = useAdminRole()
  const isAdministrator = role === 'administrator'
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [deleteId, setDeleteId] = useState(null)
  const [actionError, setActionError] = useState('')
  const loadData = useCallback(
    () => Promise.all([
      serviceRepository.getAll({ includeInactive: true }),
      categoryRepository.getAll(),
    ]),
    [],
  )
  const { data, isLoading, error, reload } = useAsyncData(loadData)
  const services = data?.[0] || []
  const categories = data?.[1] || []
  const filteredServices = services.filter((service) => {
    const matchesSearch = `${service.name} ${service.description}`.toLowerCase().includes(search.toLowerCase())
    return matchesSearch && (!categoryFilter || service.categoryId === categoryFilter)
  })

  async function toggleStatus(service) {
    setActionError('')
    try {
      await serviceRepository.setStatus(service.id, service.status === 'Inactivo')
      reload()
    } catch (requestError) {
      setActionError(requestError.message)
    }
  }

  async function deleteService() {
    setActionError('')
    try {
      const deleted = await serviceRepository.delete(deleteId)
      if (!deleted) throw new Error('No se pudo encontrar el servicio para eliminarlo.')
      setDeleteId(null)
      reload()
    } catch (requestError) {
      setActionError(requestError.message)
    }
  }

  return (
    <>
      <AdminPageHeader
        title="Servicios"
        description="Consulta y administra el catálogo de servicios."
        action={isAdministrator && (
          <Link className="btn btn-brand studio-button" to="/admin/services/new">Crear servicio</Link>
        )}
      />
      <AdminFeedback isLoading={isLoading} error={error} actionError={deleteId ? '' : actionError}>
        <div className="admin-filter-bar">
          <div className="admin-filter-field">
            <label htmlFor="service-search">Buscar servicios</label>
            <input
              id="service-search"
              className="form-control"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Nombre o descripción"
            />
          </div>
          <div className="admin-filter-field">
            <label htmlFor="service-category-filter">Categoría</label>
            <select
              id="service-category-filter"
              className="form-select"
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
            >
              <option value="">Todas las categorías</option>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
          </div>
        </div>
        {filteredServices.length === 0 ? (
          <p className="admin-empty-message">No hay servicios que coincidan con la búsqueda.</p>
        ) : (
          <div className="table-responsive admin-table-wrap">
            <table className="table admin-table align-middle">
              <thead>
                <tr>
                  <th scope="col">Servicio</th>
                  <th scope="col">Categoría</th>
                  <th scope="col">Precio</th>
                  <th scope="col">Duración</th>
                  {apiConfig.dataSource !== 'rest' && <th scope="col">Cupos</th>}
                  <th scope="col">Estado</th>
                  <th scope="col"><span className="visually-hidden">Acciones</span></th>
                </tr>
              </thead>
              <tbody>
                {filteredServices.map((service) => (
                  <tr key={service.id}>
                    <td>
                      <Link className="admin-table-primary" to={`/admin/services/${service.id}`}>{service.name}</Link>
                      <span className="admin-table-secondary">{service.description}</span>
                    </td>
                    <td>{service.categoryName}</td>
                    <td>{formatAdminCurrency(service.price)}</td>
                    <td>{service.durationMinutes} min</td>
                    {apiConfig.dataSource !== 'rest' && <td>{service.stock}</td>}
                    <td><StatusBadge variant={getAdminStatusVariant(service.status)}>{service.status}</StatusBadge></td>
                    <td>
                      <div className="admin-table-actions">
                        {isAdministrator && (
                          <Link className="admin-text-action" to={`/admin/services/${service.id}/edit`}>Editar</Link>
                        )}
                        {isAdministrator && (
                          <Button
                            variant="outline-brand"
                            className="admin-small-button"
                            onClick={() => toggleStatus(service)}
                          >
                            {service.status === 'Inactivo' ? 'Activar' : 'Desactivar'}
                          </Button>
                        )}
                        {isAdministrator && (
                          <Button
                            variant="outline-brand"
                            className="admin-small-button"
                            onClick={() => setDeleteId(service.id)}
                          >
                            Eliminar
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminFeedback>
      <Modal open={Boolean(deleteId)} title="Eliminar servicio" onClose={() => setDeleteId(null)}>
        {actionError && <Alert variant="danger">{actionError}</Alert>}
        <div className="admin-inline-actions">
          <Button variant="outline-brand" onClick={() => setDeleteId(null)}>Cancelar</Button>
          <Button variant="brand" onClick={deleteService}>Confirmar eliminación</Button>
        </div>
      </Modal>
    </>
  )
}
