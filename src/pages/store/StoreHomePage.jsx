import { Link } from 'react-router-dom'
import { useCallback } from 'react'
import { Alert } from '../../components/ui/Alert.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { SectionTitle } from '../../components/ui/SectionTitle.jsx'
import { StatusBadge } from '../../components/ui/StatusBadge.jsx'
import { ErrorState } from '../../components/ErrorState.jsx'
import { LoadingState } from '../../components/LoadingState.jsx'
import { useAsyncData } from '../../hooks/useAsyncData.js'
import { serviceRepository } from '../../services/serviceRepository.js'

const categories = [
  {
    id: 'category-manicure',
    number: '01',
    name: 'Manicure',
    description: 'Un cuidado delicado para tus manos y uñas.',
  },
  {
    id: 'category-pedicure',
    number: '02',
    name: 'Pedicure',
    description: 'Bienestar y suavidad para cada paso.',
  },
  {
    id: 'category-care',
    number: '03',
    name: 'Cuidado de uñas',
    description: 'Detalles que completan tu momento de cuidado.',
  },
]

export function StoreHomePage() {
  const loadServices = useCallback(() => serviceRepository.getAll(), [])
  const { data: services, isLoading, error } = useAsyncData(loadServices)

  return (
    <div className="store-home">
      <section className="store-hero" id="home">
        <div className="store-hero-inner">
          <div className="store-hero-copy">
            <p className="section-eyebrow">Un momento solo para ti</p>
            <h1>La belleza está en cada <em>detalle.</em></h1>
            <p className="store-hero-description">
              Manicure y pedicure en un espacio pensado para sentirte bien, cuidada y tú misma.
            </p>
            <div className="hero-actions">
              <Link className="btn btn-brand studio-button" to="/#services">Descubrir servicios</Link>
              <Link className="hero-text-link" to="/#contact">Conócenos <span aria-hidden="true">→</span></Link>
            </div>
            <p className="hero-signature"><span aria-hidden="true">✦</span> Tu belleza, a tu manera.</p>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="hero-art-orbit hero-art-orbit-one" />
            <div className="hero-art-orbit hero-art-orbit-two" />
            <div className="hero-art-sun" />
            <div className="hero-art-card">
              <span className="hero-art-monogram">N</span>
              <span className="hero-art-small">NAILSTUDIO</span>
              <span className="hero-art-caption">Un ritual<br />de bienestar</span>
            </div>
            <span className="hero-art-sparkle sparkle-one">✦</span>
            <span className="hero-art-sparkle sparkle-two">✧</span>
            <span className="hero-art-label">Cuidado con cariño</span>
          </div>
        </div>
        <div className="hero-bottom-note"><span /> Belleza · Cuidado · Bienestar</div>
      </section>

      <section className="content-section services-section" id="services">
        <div className="content-container">
          <SectionTitle
            align="center"
            eyebrow="Nuestros servicios"
            title="Pequeños detalles, grandes momentos"
            description="Una selección de servicios de ejemplo mientras preparamos el catálogo definitivo."
          />
          {isLoading && <LoadingState label="Cargando servicios..." />}
          {error && <ErrorState error={error} />}
          {services && (
            <div className="row g-4 service-card-grid">
              {services.map((service, index) => (
                <div className="col-md-6" key={service.id}>
                  <Card className="service-card h-100">
                    <div className="service-card-topline">
                      <span className="service-card-index">0{index + 1}</span>
                      <StatusBadge>Servicio de ejemplo</StatusBadge>
                    </div>
                    <h3>{service.name}</h3>
                    <p>{service.description}</p>
                    <div className="service-card-footer">
                      <span>{service.durationMinutes} minutos</span>
                      <Link to="/#categories" aria-label={`Ver categoría de ${service.name}`}>
                        Ver categoría <span aria-hidden="true">↗</span>
                      </Link>
                    </div>
                  </Card>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="content-section category-section" id="categories">
        <div className="content-container">
          <SectionTitle
            eyebrow="Encuentra tu momento"
            title="Categorías para cuidarte"
            description="Explora las áreas que formarán parte de la experiencia NailStudio."
          />
          <div className="row g-3">
            {categories.map((category) => (
              <div className="col-md-4" id={category.id} key={category.id}>
                <Card className="category-card h-100">
                  <span className="category-number">{category.number}</span>
                  <h3>{category.name}</h3>
                  <p>{category.description}</p>
                  <span className="category-arrow" aria-hidden="true">↗</span>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="content-section offer-section" id="offers">
        <div className="content-container">
          <div className="offer-panel">
            <div>
              <p className="section-eyebrow">Un detalle especial</p>
              <h2>Ofertas y novedades</h2>
              <p>En este espacio compartiremos novedades cuando estén definidas.</p>
            </div>
            <StatusBadge variant="gold">Próximamente</StatusBadge>
          </div>
          <Alert variant="light" className="offer-note">
            Aún no hay promociones publicadas. Consulta nuevamente más adelante.
          </Alert>
        </div>
      </section>

      <section className="content-section about-section" id="about">
        <div className="content-container about-grid">
          <div className="about-stamp" aria-hidden="true">
            <span>NS</span>
            <small>BEAUTY · CARE</small>
          </div>
          <div>
            <SectionTitle
              eyebrow="Sobre NailStudio"
              title="Un espacio para volver a ti"
              description="Creemos que el cuidado personal también está en esos minutos que te dedicas. Estamos dando forma a una experiencia cercana, delicada y profesional."
            />
            <Link className="hero-text-link" to="/#contact">
              Hablemos <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="content-section blog-section" id="blog">
        <div className="content-container blog-placeholder">
          <SectionTitle
            align="center"
            eyebrow="Desde nuestro espacio"
            title="Ideas para cuidarte"
            description="Consejos e inspiración estarán disponibles aquí próximamente."
          />
          <Button variant="outline-brand" disabled>Blog próximamente</Button>
        </div>
      </section>

      <section className="contact-strip">
        <div className="content-container contact-strip-inner">
          <div>
            <p className="section-eyebrow">Estamos aquí para ti</p>
            <h2>¿Tienes alguna consulta?</h2>
          </div>
          <Link className="btn btn-outline-brand studio-button" to="/#contact">
            Ver información de contacto
          </Link>
        </div>
      </section>
    </div>
  )
}
