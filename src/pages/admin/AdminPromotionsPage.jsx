import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { AdminFeedback } from '../../components/admin/AdminFeedback.jsx'
import { AdminPageHeader } from '../../components/admin/AdminPageHeader.jsx'
import { Alert } from '../../components/ui/Alert.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Modal } from '../../components/ui/Modal.jsx'
import { StatusBadge } from '../../components/ui/StatusBadge.jsx'
import { useAsyncData } from '../../hooks/useAsyncData.js'
import { promotionRepository } from '../../services/promotionRepository.js'
import { formatAdminDate, getAdminStatusVariant } from '../../utils/adminFormatters.js'

export function AdminPromotionsPage() {
  const [actionError, setActionError] = useState('')
  const [deleteId, setDeleteId] = useState(null)
  const loadPromotions = useCallback(() => promotionRepository.getAll({ includeInactive: true }), [])
  const { data: promotions, isLoading, error, reload } = useAsyncData(loadPromotions)
  const deletePromotion = (promotions || []).find((promotion) => promotion.id === deleteId)

  async function toggleStatus(promotion) {
    setActionError('')
    try {
      await promotionRepository.setStatus(promotion.id, promotion.status === 'Inactiva')
      reload()
    } catch (requestError) {
      setActionError(requestError.message)
    }
  }

  async function confirmDeletePromotion() {
    setActionError('')
    try {
      const deleted = await promotionRepository.delete(deleteId)
      if (!deleted) throw new Error('No se encontró la promoción que quieres eliminar.')
      setDeleteId(null)
      reload()
    } catch (requestError) {
      setActionError(requestError.message)
    }
  }

  return (
    <>
      <AdminPageHeader
        title="Promociones"
        description="Gestiona servicios asociados, descuentos y vigencias."
        action={<Link className="btn btn-brand studio-button" to="/admin/promotions/new">Crear promoción</Link>}
      />
      <AdminFeedback isLoading={isLoading} error={error} actionError={deleteId ? '' : actionError}>
        {!promotions?.length ? (
          <p className="admin-empty-message">Todavía no hay promociones registradas.</p>
        ) : (
          <div className="table-responsive admin-table-wrap">
            <table className="table admin-table align-middle">
              <thead>
                <tr>
                  <th scope="col">Promoción</th>
                  <th scope="col">Servicios y descuentos</th>
                  <th scope="col">Vigencia</th>
                  <th scope="col">Estado</th>
                  <th scope="col"><span className="visually-hidden">Acciones</span></th>
                </tr>
              </thead>
              <tbody>
                {promotions.map((promotion) => (
                  <tr key={promotion.id}>
                    <td>
                      <span className="admin-table-primary">{promotion.name}</span>
                      <span className="admin-table-secondary">{promotion.description}</span>
                    </td>
                    <td>
                      <span className="admin-price-current">
                        {Object.keys(promotion.serviceDiscounts || {}).length} servicios
                      </span>
                      <span className="admin-table-secondary">
                        {[...new Set(Object.values(promotion.serviceDiscounts || {}).map(Number))]
                          .sort((left, right) => left - right)
                          .map((discount) => `${discount}%`)
                          .join(', ') || 'Sin servicios asociados'}
                      </span>
                    </td>
                    <td>{formatAdminDate(promotion.startDate)} – {formatAdminDate(promotion.endDate)}</td>
                    <td><StatusBadge variant={getAdminStatusVariant(promotion.status)}>{promotion.status}</StatusBadge></td>
                    <td>
                      <div className="admin-table-actions">
                        <Link className="admin-text-action" to={`/admin/promotions/${promotion.id}/edit`}>Editar</Link>
                        <Button variant="outline-brand" className="admin-small-button" onClick={() => toggleStatus(promotion)}>
                          {promotion.status === 'Inactiva' ? 'Activar' : 'Desactivar'}
                        </Button>
                        <Button variant="outline-brand" className="admin-small-button" onClick={() => setDeleteId(promotion.id)}>
                          Eliminar
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminFeedback>
      <Modal open={Boolean(deleteId)} title="Eliminar promoción" onClose={() => setDeleteId(null)}>
        {actionError && <Alert variant="danger">{actionError}</Alert>}
        <p>
          {deletePromotion
            ? `¿Eliminar la promoción ${deletePromotion.name}?`
            : 'La promoción seleccionada ya no está disponible.'}
        </p>
        <div className="admin-inline-actions">
          <Button variant="outline-brand" onClick={() => setDeleteId(null)}>Cancelar</Button>
          <Button onClick={confirmDeletePromotion}>Confirmar eliminación</Button>
        </div>
      </Modal>
    </>
  )
}
