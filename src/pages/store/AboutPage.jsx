import { StorePageHeading } from '../../components/StorePageHeading.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { SectionTitle } from '../../components/ui/SectionTitle.jsx'
import { StatusBadge } from '../../components/ui/StatusBadge.jsx'
import { aboutContent } from '../../data/publicSiteContent.js'

export function AboutPage() {
  return (
    <div className="about-page">
      <div className="content-container store-page-content">
        <StorePageHeading
          eyebrow="Conoce NailStudio"
          title="Un espacio para volver a ti"
          description="Una propuesta de cuidado personal con una identidad delicada, moderna y cercana."
        />
        <div className="about-page-hero">
          <div className="about-page-monogram" aria-hidden="true">NS</div>
          <div>
            <StatusBadge variant="gold">Presentación demostrativa</StatusBadge>
            <p>{aboutContent.history}</p>
            <p>{aboutContent.experience}</p>
          </div>
        </div>
        <section className="about-values-section">
          <SectionTitle
            align="center"
            eyebrow="Lo que nos inspira"
            title="Nuestra misión, visión y valores"
          />
          <div className="row g-4">
            <div className="col-md-6">
              <Card className="about-statement-card h-100">
                <span className="category-number">01</span>
                <h2>Misión</h2>
                <p>{aboutContent.mission}</p>
              </Card>
            </div>
            <div className="col-md-6">
              <Card className="about-statement-card h-100">
                <span className="category-number">02</span>
                <h2>Visión</h2>
                <p>{aboutContent.vision}</p>
              </Card>
            </div>
          </div>
          <div className="about-values-row">
            <h2>Nuestros valores</h2>
            <div>
              {aboutContent.values.map((value) => <StatusBadge key={value}>{value}</StatusBadge>)}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
