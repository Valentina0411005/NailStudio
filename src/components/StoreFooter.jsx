import { Link } from 'react-router-dom'
import { siteConfig } from '../data/siteConfig.js'

const footerLinks = [
  { label: 'Inicio', target: 'home' },
  { label: 'Servicios', target: 'services' },
  { label: 'Nosotros', target: 'about' },
  { label: 'Blog', target: 'blog' },
  { label: 'Contacto', target: 'contact' },
]
const currentYear = new Date().getFullYear()

export function StoreFooter() {
  return (
    <footer className="store-footer" id="contact">
      <div className="footer-main">
        <div className="footer-brand-column">
          <Link className="brand-lockup footer-brand" to="/#home">
            <span className="brand-monogram" aria-hidden="true">N</span>
            <span className="brand-wordmark">{siteConfig.name}</span>
          </Link>
          <p>{siteConfig.description}</p>
          <p className="footer-demo-note">Información de contacto y horarios demostrativos.</p>
        </div>

        <div>
          <h2 className="footer-heading">Explora</h2>
          <ul className="footer-link-list">
            {footerLinks.map((item) => (
              <li key={item.target}>
                <Link to={`/#${item.target}`}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="footer-heading">Servicios</h2>
          <ul className="footer-link-list">
            <li><Link to="/#category-manicure">Manicure</Link></li>
            <li><Link to="/#category-pedicure">Pedicure</Link></li>
            <li><Link to="/#category-care">Cuidado de uñas</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="footer-heading">Encuéntranos</h2>
          <ul className="footer-contact-list">
            <li><a href={`mailto:${siteConfig.contact.email}`}>{siteConfig.contact.email}</a></li>
            <li><a href={`tel:${siteConfig.contact.phoneLink}`}>{siteConfig.contact.phone}</a></li>
          </ul>
          <h3 className="footer-subheading">Horario de ejemplo</h3>
          <ul className="footer-hours-list">
            {siteConfig.openingHours.map((item) => (
              <li key={item.days}>
                <span>{item.days}</span>
                <span>{item.hours}</span>
              </li>
            ))}
          </ul>
          <div className="footer-social-links" aria-label="Redes sociales">
            {siteConfig.socialLinks.length > 0
              ? siteConfig.socialLinks.map((link) => (
                  <a href={link.href} key={link.label} rel="noreferrer" target="_blank">
                    {link.label}
                  </a>
                ))
              : <span>Redes sociales: enlaces por configurar</span>}
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© {currentYear} NailStudio. Todos los derechos reservados.</p>
        <Link to="/admin">Acceso administrativo</Link>
      </div>
    </footer>
  )
}
