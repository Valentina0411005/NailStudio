import { Link } from 'react-router-dom'
import { Card } from './ui/Card.jsx'

export function ArticleCard({ article }) {
  return (
    <Card className="article-card h-100">
      <Link to={`/blog/${article.slug}`} aria-label={`Leer artículo: ${article.title}`}>
        <img
          className="article-card-image"
          src={article.image}
          alt={`Fotografía para el artículo ${article.title}`}
          loading="lazy"
        />
      </Link>
      <div className="article-card-content">
        <p className="article-meta">{article.date} · {article.author}</p>
        <h2><Link to={`/blog/${article.slug}`}>{article.title}</Link></h2>
        <p>{article.summary}</p>
        <Link className="service-detail-link" to={`/blog/${article.slug}`}>
          Leer artículo <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </Card>
  )
}
