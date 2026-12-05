import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import heroImage from '../../assets/hero-manicure.jpg'
import { ArticleCard } from '../../components/ArticleCard.jsx'
import { ErrorState } from '../../components/ErrorState.jsx'
import { LoadingState } from '../../components/LoadingState.jsx'
import { PromotionCard } from '../../components/PromotionCard.jsx'
import { ServiceCard } from '../../components/ServiceCard.jsx'
import { Alert } from '../../components/ui/Alert.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { SectionTitle } from '../../components/ui/SectionTitle.jsx'
import { useAsyncData } from '../../hooks/useAsyncData.js'
import { articleRepository } from '../../services/articleRepository.js'
import { categoryRepository } from '../../services/categoryRepository.js'
import { promotionRepository } from '../../services/promotionRepository.js'
import { serviceRepository } from '../../services/serviceRepository.js'
import { businessBenefits, demoTestimonials, galleryItems } from '../../data/publicSiteContent.js'

export function StoreHomePage() {
  const loadHomeContent = useCallback(async () => {
    const [services, categories, promotions, articles] = await Promise.all([
      serviceRepository.getAll(),
      categoryRepository.getAll(),
      promotionRepository.getAll(),
      articleRepository.getAll(),
    ])
    return { services, categories, promotions, articles }
  }, [])
  const { data, isLoading, error } = useAsyncData(loadHomeContent)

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
            <p className="section-eyebrow">NailStudio · Belleza y cuidado</p>
            <h1>Un momento para ti.<br /><em>Un detalle que inspira.</em></h1>
            <p>
              Manicure y pedicure en una experiencia delicada, cercana y pensada para ti.
            </p>
            <Link className="btn btn-brand studio-button" to="/services">
              Conoce nuestros servicios
            </Link>
          </div>
          <span className="hero-image-caption">Un ritual de cuidado, a tu manera</span>
        </div>
      </section>

      <section className="home-intro content-container">
        <p className="section-eyebrow">Bienvenida a NailStudio</p>
        <h2>Cuidarte también es regalarte tiempo.</h2>
        <p>
          Te invitamos a descubrir servicios de manicure, pedicure y cuidado de uñas.
          Los precios, tiempos y promociones publicados en esta etapa son demostrativos.
        </p>
      </section>
      <div className="content-container">
        <Alert variant="light" className="demo-content-note">
          Los precios, promociones y testimonios se muestran solo como ejemplos de interfaz.
        </Alert>
        {error && <ErrorState error={error} />}
      </div>

      <section className="content-section home-services-section">
        <div className="content-container">
          <SectionTitle
            align="center"
            eyebrow="Elige tu servicio"
            title="Un cuidado hecho a tu medida"
            description="Conoce algunas de las opciones disponibles en nuestro catálogo demostrativo."
          />
          {isLoading && <LoadingState label="Cargando servicios..." />}
          {data && (
            <div className="row g-4">
              {data.services.slice(0, 3).map((service) => (
                <div className="col-md-6 col-lg-4" key={service.id}>
                  <ServiceCard service={service} />
                </div>
              ))}
            </div>
          )}
          <div className="centered-link-row">
            <Link className="hero-text-link" to="/services">Ver los 12 servicios <span aria-hidden="true">→</span></Link>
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
          {data && (
            <div className="row g-3">
              {data.categories.map((category, index) => (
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

      <section className="content-section home-offers-section">
        <div className="content-container">
          <SectionTitle
            align="center"
            eyebrow="Un detalle especial"
            title="Promociones demostrativas"
            description="Los precios y vigencias son ejemplos; no representan una oferta comercial vigente."
          />
          {data && (
            <div className="row g-4">
              {data.promotions.slice(0, 2).map((promotion) => (
                <div className="col-md-6" key={promotion.id}>
                  <PromotionCard promotion={promotion} />
                </div>
              ))}
            </div>
          )}
          <div className="centered-link-row">
            <Link className="hero-text-link" to="/offers">Ver ofertas <span aria-hidden="true">→</span></Link>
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
            description="Testimonios de ejemplo para mostrar el diseño; no corresponden a clientes reales."
          />
          <div className="row g-3">
            {demoTestimonials.map((testimonial, index) => (
              <div className="col-md-4" key={`${testimonial.service}-${index}`}>
                <Card className="testimonial-card h-100">
                  <span className="testimonial-stars" aria-label="Cinco estrellas demostrativas">★★★★★</span>
                  <blockquote>{testimonial.quote}</blockquote>
                  <p>{testimonial.author}</p>
                  <span>{testimonial.service}</span>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </section>

      {data && (
        <section className="content-section home-blog-section">
          <div className="content-container">
            <SectionTitle
              eyebrow="Consejos para ti"
              title="Ideas para cuidar tus uñas"
              description="Lee recomendaciones generales y conoce más sobre el cuidado de uñas."
            />
            <div className="row g-4">
              {data.articles.slice(0, 2).map((article) => (
                <div className="col-md-6" key={article.slug}>
                  <ArticleCard article={article} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="home-reservation-cta">
        <div className="content-container reservation-cta-inner">
          <div>
            <p className="section-eyebrow">Tu próximo momento comienza aquí</p>
            <h2>Descubre el servicio ideal para ti.</h2>
          </div>
          <Link className="btn btn-outline-brand studio-button" to="/services">
            Explorar servicios
          </Link>
        </div>
      </section>
    </div>
  )
}
