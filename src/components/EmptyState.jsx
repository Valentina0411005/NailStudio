import { Link } from 'react-router-dom'

export function EmptyState({ title, message, linkTo = '/', linkLabel = 'Volver al inicio' }) {
  return (
    <section className="empty-state">
      <span className="empty-state-mark" aria-hidden="true">N</span>
      <h2>{title}</h2>
      <p>{message}</p>
      <Link className="btn btn-outline-brand studio-button" to={linkTo}>{linkLabel}</Link>
    </section>
  )
}
