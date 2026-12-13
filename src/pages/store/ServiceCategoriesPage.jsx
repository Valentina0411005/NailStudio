import { useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ErrorState } from '../../components/ErrorState.jsx'
import { LoadingState } from '../../components/LoadingState.jsx'
import { ServiceCard } from '../../components/ServiceCard.jsx'
import { StorePageHeading } from '../../components/StorePageHeading.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { useAsyncData } from '../../hooks/useAsyncData.js'
import { categoryRepository } from '../../services/categoryRepository.js'
import { promotionRepository } from '../../services/promotionRepository.js'
import { serviceRepository } from '../../services/serviceRepository.js'
import { findActivePromotionForService } from '../../utils/servicePromotions.js'

export function ServiceCategoriesPage() {
  const { categoryId } = useParams()
  const loadData = useCallback(async () => {
    const [categories, services, promotions] = await Promise.all([
      categoryRepository.getAll(),
      serviceRepository.getAll(),
      promotionRepository.getAll(),
    ])
    return { categories, services, promotions }
  }, [])
  const { data, isLoading, error } = useAsyncData(loadData)
  const selectedCategory = data?.categories.find((category) => category.id === categoryId)
  const filteredServices = data?.services.filter(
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
        eyebrow="Explora por categoría"
        title={selectedCategory?.name || 'Categorías'}
        description={
          selectedCategory?.description
          || 'Elige una categoría para descubrir los servicios relacionados.'
        }
      />
      {data && (
        <nav className="catalog-filters" aria-label="Filtrar por categoría">
          <Link className={`catalog-filter${!categoryId ? ' is-active' : ''}`} to="/categories">
            Todas
          </Link>
          {data.categories.map((category) => (
            <Link
              aria-current={categoryId === category.id ? 'page' : undefined}
              className={`catalog-filter${categoryId === category.id ? ' is-active' : ''}`}
              key={category.id}
              to={`/categories/${category.id}`}
            >
              {category.name}
            </Link>
          ))}
        </nav>
      )}
      {isLoading && <LoadingState label="Cargando categorías..." />}
      {error && <ErrorState error={error} />}
      {data && !categoryId && (
        <div className="row g-4 category-overview-grid">
          {data.categories.map((category) => {
            const count = data.services.filter((service) => service.categoryId === category.id).length
            return (
              <div className="col-md-4" key={category.id}>
                <Link className="category-overview-link" to={`/categories/${category.id}`}>
                  <Card className="category-overview-card h-100">
                    <span className="category-overview-count">{count} servicios</span>
                    <h2>{category.name}</h2>
                    <p>{category.description}</p>
                    <span className="service-detail-link">Explorar <span aria-hidden="true">→</span></span>
                  </Card>
                </Link>
              </div>
            )
          })}
        </div>
      )}
      {filteredServices && categoryId && (
        <>
          <p className="catalog-results-count">{filteredServices.length} servicios</p>
          <div className="row g-4">
            {filteredServices.map((service) => (
              <div className="col-md-6 col-xl-4" key={service.id}>
                <ServiceCard
                  promotion={findActivePromotionForService(data.promotions, service.id)}
                  service={service}
                />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
