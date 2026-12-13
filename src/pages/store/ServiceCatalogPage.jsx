import { useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ErrorState } from '../../components/ErrorState.jsx'
import { LoadingState } from '../../components/LoadingState.jsx'
import { ServiceCard } from '../../components/ServiceCard.jsx'
import { StorePageHeading } from '../../components/StorePageHeading.jsx'
import { useAsyncData } from '../../hooks/useAsyncData.js'
import { categoryRepository } from '../../services/categoryRepository.js'
import { promotionRepository } from '../../services/promotionRepository.js'
import { serviceRepository } from '../../services/serviceRepository.js'
import { findActivePromotionForService } from '../../utils/servicePromotions.js'

export function ServiceCatalogPage() {
  const [searchParams] = useSearchParams()
  const categoryId = searchParams.get('category')
  const loadCatalog = useCallback(async () => {
    const [services, categories, promotions] = await Promise.all([
      serviceRepository.getAll(),
      categoryRepository.getAll(),
      promotionRepository.getAll(),
    ])
    return { services, categories, promotions }
  }, [])
  const { data, isLoading, error } = useAsyncData(loadCatalog)
  const selectedCategory = data?.categories.find((category) => category.id === categoryId)
  const visibleServices = data?.services.filter(
    (service) => !categoryId || service.categoryId === categoryId,
  )

  if (data && categoryId && !selectedCategory) {
    return (
      <div className="content-container store-page-content">
        <StorePageHeading title="Categoría no encontrada" />
        <Link className="btn btn-outline-brand studio-button" to="/categories">
          Ver categorías
        </Link>
      </div>
    )
  }

  return (
    <div className="content-container store-page-content">
      <StorePageHeading
        eyebrow="Catálogo"
        title={selectedCategory ? selectedCategory.name : 'Nuestros servicios'}
        description={
          selectedCategory?.description
          || 'Explora los 12 servicios de manicure, pedicure y cuidado adicional.'
        }
      />
      {data && (
        <nav className="catalog-filters" aria-label="Filtrar servicios por categoría">
          <Link className={`catalog-filter${!categoryId ? ' is-active' : ''}`} to="/services">
            Todos los servicios
          </Link>
          {data.categories.map((category) => (
            <Link
              aria-current={categoryId === category.id ? 'page' : undefined}
              className={`catalog-filter${categoryId === category.id ? ' is-active' : ''}`}
              key={category.id}
              to={`/services?category=${encodeURIComponent(category.id)}`}
            >
              {category.name}
            </Link>
          ))}
        </nav>
      )}
      {isLoading && <LoadingState label="Cargando catálogo..." />}
      {error && <ErrorState error={error} />}
      {visibleServices && (
        <div className="row g-4">
          {visibleServices.map((service) => (
            <div className="col-md-6 col-xl-4" key={service.id}>
              <ServiceCard
                promotion={findActivePromotionForService(data.promotions, service.id)}
                service={service}
              />
            </div>
          ))}
        </div>
      )}
      {visibleServices?.length === 0 && (
        <p className="catalog-empty-message">No hay servicios en esta categoría todavía.</p>
      )}
    </div>
  )
}
