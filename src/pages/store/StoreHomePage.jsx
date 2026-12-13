import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import heroImage from '../../assets/hello-nails/ManiTrad-v4.webp'
import { ErrorState } from '../../components/ErrorState.jsx'
import { LoadingState } from '../../components/LoadingState.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { SectionTitle } from '../../components/ui/SectionTitle.jsx'
import { useAsyncData } from '../../hooks/useAsyncData.js'
import { categoryRepository } from '../../services/categoryRepository.js'
import { businessBenefits, demoTestimonials, galleryItems } from '../../data/publicSiteContent.js'

export function StoreHomePage() {
  const loadCategories = useCallback(() => categoryRepository.getAll(), [])
  const { data: categories, isLoading, error } = useAsyncData(loadCategories)

  return (
    <div className="store-home">
      <section className="home-hero">
        <div className="home-hero-image-wrap">
          <img
            className="home-hero-image"
            src={heroImage}
            alt="Manicure profesional realizada en un salón"
            fetchPriority="high"
          />
          <div className="home-hero-shade" />
          <div className="home-hero-copy">
            <p className="section-eyebrow">Tu próximo momento comienza aquí</p>
            <h1>Descubre el servicio ideal para ti.</h1>
            <p>Un espacio para regalarte un momento de cuidado y bienestar.</p>
          </div>
        </div>
      </section>

      <section className="content-section home-gallery-section">
        <div className="content-container">
          <SectionTitle
            align="center"
            eyebrow="Nuestro espacio"
            title="Detalles que nos inspiran"
            description="Galería fotográfica ilustrativa de manicure y cuidado de uñas."
          />
          <div className="gallery-grid">
            {galleryItems.map((item) => (
              <figure className="gallery-item" key={item.title}>
                <img src={item.image} alt={item.title} loading="lazy" />
                <figcaption>{item.title}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="content-section home-categories-section">
        <div className="content-container">
          <SectionTitle
            eyebrow="Explora el catálogo"
            title="Encuentra tu categoría"
            description="Filtra los servicios según el cuidado que buscas."
          />
          {isLoading && <LoadingState label="Cargando categorías..." />}
          {error && <ErrorState error={error} />}
          {categories && (
            <div className="row g-3">
              {categories.map((category, index) => (
                <div className="col-md-4" key={category.id}>
                  <Link className="home-category-link" to={`/categories/${category.id}`}>
                    <Card className="home-category-card h-100">
                      <span className="category-number">0{index + 1}</span>
                      <h3>{category.name}</h3>
                      <p>{category.description}</p>
                      <span className="category-arrow" aria-hidden="true">↗</span>
                    </Card>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="content-section home-benefits-section">
        <div className="content-container">
          <SectionTitle
            eyebrow="Nuestra forma de cuidar"
            title="Una experiencia que se siente"
            description="Queremos que cada visita se sienta cercana y especial."
          />
          <div className="row g-3">
            {businessBenefits.map((benefit, index) => (
              <div className="col-md-4" key={benefit.title}>
                <Card className="benefit-card h-100">
                  <span className="benefit-mark">0{index + 1}</span>
                  <h3>{benefit.title}</h3>
                  <p>{benefit.description}</p>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="content-section home-testimonials-section">
        <div className="content-container">
          <SectionTitle
            align="center"
            eyebrow="Lo que queremos transmitir"
            title="Palabras que inspiran"
          />
          <div className="row g-3">
            {demoTestimonials.map((testimonial, index) => (
              <div className="col-md-4" key={`${testimonial.service}-${index}`}>
                <Card className="testimonial-card h-100">
                  <span className="testimonial-stars" aria-label="Cinco estrellas">★★★★★</span>
                  <blockquote>{testimonial.quote}</blockquote>
                  <p>{testimonial.author}</p>
                  <span>{testimonial.service}</span>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
