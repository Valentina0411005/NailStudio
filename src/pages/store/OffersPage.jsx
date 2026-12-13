import { useCallback } from 'react'
import { ErrorState } from '../../components/ErrorState.jsx'
import { EmptyState } from '../../components/EmptyState.jsx'
import { LoadingState } from '../../components/LoadingState.jsx'
import { PromotionCard } from '../../components/PromotionCard.jsx'
import { StorePageHeading } from '../../components/StorePageHeading.jsx'
import { useAsyncData } from '../../hooks/useAsyncData.js'
import { promotionRepository } from '../../services/promotionRepository.js'
import { serviceRepository } from '../../services/serviceRepository.js'

function getLocalDate() {
  const now = new Date()
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-')
}

const today = getLocalDate()

export function OffersPage() {
  const loadOffers = useCallback(async () => {
    const [promotions, services] = await Promise.all([
      promotionRepository.getAll(),
      serviceRepository.getAll(),
    ])
    return { promotions, services }
  }, [])
  const { data, isLoading, error } = useAsyncData(loadOffers)
  const promotions = data?.promotions
  const services = data?.services || []
  const activePromotions = promotions?.filter((promotion) => (
    promotion.status === 'Activa' && promotion.startDate <= today && promotion.endDate >= today
  ))

  return (
    <div className="content-container store-page-content">
      <StorePageHeading
        eyebrow="Beneficios especiales"
        title="Ofertas"
        description="Descubre nuestras promociones."
      />
      {isLoading && <LoadingState label="Cargando promociones..." />}
      {error && <ErrorState error={error} />}
      {activePromotions?.length === 0 && (
        <EmptyState
          title="No hay ofertas disponibles"
          message="Vuelve pronto para descubrir nuevas promociones."
          linkTo="/services"
          linkLabel="Explorar servicios"
        />
      )}
      {activePromotions?.length > 0 && (
        <div className="row g-4 offers-grid">
          <div className="col-12">
            <PromotionCard
              promotion={activePromotions[0]}
              promotions={activePromotions}
              services={services}
            />
          </div>
        </div>
      )}
    </div>
  )
}
