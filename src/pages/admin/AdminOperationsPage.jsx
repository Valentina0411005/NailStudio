import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { AdminFeedback } from '../../components/admin/AdminFeedback.jsx'
import { AdminPageHeader } from '../../components/admin/AdminPageHeader.jsx'
import { StatusBadge } from '../../components/ui/StatusBadge.jsx'
import { useAsyncData } from '../../hooks/useAsyncData.js'
import { adminOperationRepository } from '../../services/adminOperationRepository.js'
import { formatAdminCurrency, formatAdminDate, getAdminStatusVariant } from '../../utils/adminFormatters.js'

export function AdminOperationsPage() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const loadOperations = useCallback(() => adminOperationRepository.getAll(), [])
  const { data: operations, isLoading, error } = useAsyncData(loadOperations)
  const filteredOperations = (operations || []).filter((operation) => {
    const matchesSearch = `${operation.id} ${operation.customer.name} ${operation.customer.email}`
      .toLowerCase()
      .includes(search.toLowerCase())
    return matchesSearch && (!statusFilter || operation.status === statusFilter)
  })
  const statuses = [...new Set((operations || []).map((operation) => operation.status))]

  return (
    <>
      <AdminPageHeader
        title="Reservas y operaciones"
        description="Solicitudes y registros de ejemplo. No representan pagos ni reservas confirmadas en un sistema real."
      />
      <AdminFeedback isLoading={isLoading} error={error}>
        <div className="admin-filter-bar">
          <div className="admin-filter-field">
            <label htmlFor="operation-search">Buscar operación</label>
            <input id="operation-search" className="form-control" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Código, nombre o correo" />
          </div>
          <div className="admin-filter-field">
            <label htmlFor="operation-status">Estado</label>
            <select id="operation-status" className="form-select" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="">Todos los estados</option>
              {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          </div>
        </div>
        {filteredOperations.length === 0 ? (
          <p className="admin-empty-message">No hay operaciones que coincidan con los filtros.</p>
        ) : (
          <div className="table-responsive admin-table-wrap">
            <table className="table admin-table align-middle">
              <thead>
                <tr>
                  <th scope="col">Operación</th>
                  <th scope="col">Cliente</th>
                  <th scope="col">Fecha y hora</th>
                  <th scope="col">Estado</th>
                  <th scope="col">Pago demo</th>
                  <th scope="col">Total demo</th>
                  <th scope="col"><span className="visually-hidden">Detalle</span></th>
                </tr>
              </thead>
              <tbody>
                {filteredOperations.map((operation) => (
                  <tr key={operation.id}>
                    <td><span className="admin-table-primary">{operation.id}</span></td>
                    <td>
                      <span className="admin-table-primary">{operation.customer.name}</span>
                      <span className="admin-table-secondary">{operation.customer.email}</span>
                    </td>
                    <td>{formatAdminDate(operation.date)} · {operation.time}</td>
                    <td><StatusBadge variant={getAdminStatusVariant(operation.status)}>{operation.status}</StatusBadge></td>
                    <td><span className="admin-table-secondary">{operation.paymentStatus}</span></td>
                    <td>{formatAdminCurrency(operation.total)}</td>
                    <td><Link className="admin-text-action" to={`/admin/operations/${operation.id}`}>Ver detalle</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminFeedback>
    </>
  )
}
