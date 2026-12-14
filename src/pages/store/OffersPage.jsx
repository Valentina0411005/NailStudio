import { useCallback } from 'react'
import { ErrorState } from '../../components/ErrorState.jsx'
import { EmptyState } from '../../components/EmptyState.jsx'
import { LoadingState } from '../../components/LoadingState.jsx'
import { PromotionCard } from '../../components/PromotionCard.jsx'
import { StorePageHeading } from '../../components/StorePageHeading.jsx'
import { useAsyncData } from '../../hooks/useAsyncData.js'
import { promotionRepository } from '../../services/promotionRepository.js'
import { serviceRepository } from '../../services/serviceRepository.js'
import { buildFeaturedOffers } from '../../utils/featuredOffers.js'

export function OffersPage() {
  const loadOffers = useCallback(async () => {
    const [promotions, services] = await Promise.all([
      promotionRepository.getAll(),
      serviceRepository.getAll(),
    ])
    return buildFeaturedOffers(services, promotions)
  }, [])
  const { data: offers, isLoading, error } = useAsyncData(loadOffers)

  return (
    <div className="content-container store-page-content">
      <StorePageHeading
        eyebrow="Beneficios especiales"
        title="Ofertas"
        description="Descubre nuestras promociones."
      />
      {isLoading && <LoadingState label="Cargando promociones..." />}
      {error && <ErrorState error={error} />}
      {offers?.length === 0 && (
        <EmptyState
          title="Sin ofertas por ahora"
          message="Vuelve pronto para descubrir nuevas promociones."
          linkTo="/services"
          linkLabel="Explorar servicios"
        />
      )}
      {offers && (
        <div className="row g-4 offers-grid">
          {offers.map((offer) => (
            <div className="col-md-6" key={offer.id}>
              <PromotionCard promotion={offer} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
