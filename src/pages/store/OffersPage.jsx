import { useCallback } from 'react'
import { ErrorState } from '../../components/ErrorState.jsx'
import { LoadingState } from '../../components/LoadingState.jsx'
import { PromotionCard } from '../../components/PromotionCard.jsx'
import { StorePageHeading } from '../../components/StorePageHeading.jsx'
import { Alert } from '../../components/ui/Alert.jsx'
import { useAsyncData } from '../../hooks/useAsyncData.js'
import { promotionRepository } from '../../services/promotionRepository.js'

export function OffersPage() {
  const loadPromotions = useCallback(() => promotionRepository.getAll(), [])
  const { data: promotions, isLoading, error } = useAsyncData(loadPromotions)

  return (
    <div className="content-container store-page-content">
      <StorePageHeading
        eyebrow="Beneficios especiales"
        title="Ofertas"
        description="Promociones de ejemplo con valores y fechas demostrativas."
      />
      <Alert variant="light">
        Estas promociones son datos de demostración. No representan descuentos vigentes ni una oferta de compra.
      </Alert>
      {isLoading && <LoadingState label="Cargando promociones..." />}
      {error && <ErrorState error={error} />}
      {promotions && (
        <div className="row g-4 offers-grid">
          {promotions.map((promotion) => (
            <div className="col-md-6" key={promotion.id}>
              <PromotionCard promotion={promotion} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
