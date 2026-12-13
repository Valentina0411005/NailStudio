import { useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ErrorState } from '../../components/ErrorState.jsx'
import { LoadingState } from '../../components/LoadingState.jsx'
import { ServiceCard } from '../../components/ServiceCard.jsx'
import { ServiceSelectionButton } from '../../components/ServiceSelectionButton.jsx'
import { StorePageHeading } from '../../components/StorePageHeading.jsx'
import { StatusBadge } from '../../components/ui/StatusBadge.jsx'
import { SectionTitle } from '../../components/ui/SectionTitle.jsx'
import { useAsyncData } from '../../hooks/useAsyncData.js'
import { serviceRepository } from '../../services/serviceRepository.js'
import { promotionRepository } from '../../services/promotionRepository.js'
import { findActivePromotionForService, promotionalServicePrice } from '../../utils/servicePromotions.js'
import { formatCurrency } from '../../utils/formatCurrency.js'

export function ServiceDetailPage() {
  const { serviceId } = useParams()
  const loadData = useCallback(async () => {
    const [service, services, promotions] = await Promise.all([
      serviceRepository.getById(serviceId),
      serviceRepository.getAll(),
      promotionRepository.getAll(),
    ])
    return { service, services, promotions }
  }, [serviceId])
  const { data, isLoading, error } = useAsyncData(loadData)

  if (isLoading) {
    return <div className="content-container store-page-content"><LoadingState label="Cargando servicio..." /></div>
  }
  if (error) {
    return <div className="content-container store-page-content"><ErrorState error={error} /></div>
  }
  if (!data?.service) {
    return (
      <div className="content-container store-page-content">
        <StorePageHeading title="Servicio no encontrado" />
        <p>Revisa el enlace o vuelve al catálogo de servicios.</p>
        <Link className="btn btn-outline-brand studio-button" to="/services">Ver servicios</Link>
      </div>
    )
  }

  const { service, services, promotions } = data
  const promotion = findActivePromotionForService(promotions, service.id)
  const discountPercent = promotion?.serviceDiscounts?.[service.id]
  const discountedPrice = discountPercent
    ? promotionalServicePrice(service.price, discountPercent)
    : null
  const relatedServices = services
    .filter((item) => item.categoryId === service.categoryId && item.id !== service.id)
    .slice(0, 3)

  return (
    <div className="content-container store-page-content">
      <StorePageHeading
        eyebrow={service.categoryName}
        title={service.name}
        description={service.description}
        parentItems={[
          { label: 'Servicios', to: '/services' },
          { label: service.categoryName, to: `/categories/${service.categoryId}` },
        ]}
      />
      <div className="service-detail-layout">
        <img
          className="service-detail-image"
          src={service.image}
          alt={`Fotografía ilustrativa de ${service.name}`}
        />
        <div className="service-detail-copy">
          <div className="service-product-meta">
            <span>{service.categoryName}</span>
            <StatusBadge>{service.status}</StatusBadge>
          </div>
          <p className="service-detail-description">{service.fullDescription}</p>
          <div className="service-detail-stats">
            <div className="service-detail-price">
              <span>Precio</span>
              {discountedPrice !== null && <s>{formatCurrency(service.price)}</s>}
              <strong>{formatCurrency(discountedPrice ?? service.price)}</strong>
              {discountPercent && <small>{discountPercent}% de descuento</small>}
            </div>
            <div><span>Duración estimada</span><strong>{service.durationMinutes} minutos</strong></div>
          </div>
          <h2>¿Qué incluye?</h2>
          <ul className="service-feature-list">
            {service.features.map((feature) => <li key={feature}>{feature}</li>)}
          </ul>
          <div className="service-detail-actions">
            <ServiceSelectionButton service={service} promotion={promotion} />
            <Link className="service-detail-link" to="/services">Volver al catálogo</Link>
          </div>
        </div>
      </div>
      {relatedServices.length > 0 && (
        <section className="related-services-section">
          <SectionTitle title="También te puede interesar" />
          <div className="row g-4">
            {relatedServices.map((relatedService) => (
              <div className="col-md-6 col-xl-4" key={relatedService.id}>
                <ServiceCard
                  promotion={findActivePromotionForService(promotions, relatedService.id)}
                  service={relatedService}
                />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
