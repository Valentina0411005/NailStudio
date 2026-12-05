import { useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ErrorState } from '../../components/ErrorState.jsx'
import { LoadingState } from '../../components/LoadingState.jsx'
import { StorePageHeading } from '../../components/StorePageHeading.jsx'
import { EmptyState } from '../../components/EmptyState.jsx'
import { useAsyncData } from '../../hooks/useAsyncData.js'
import { articleRepository } from '../../services/articleRepository.js'

export function BlogArticlePage() {
  const { articleSlug } = useParams()
  const loadArticle = useCallback(() => articleRepository.getBySlug(articleSlug), [articleSlug])
  const { data: article, isLoading, error } = useAsyncData(loadArticle)

  return (
    <div className="content-container store-page-content">
      {isLoading && <LoadingState label="Cargando artículo..." />}
      {error && <ErrorState error={error} />}
      {!isLoading && !error && !article && (
        <EmptyState
          title="Artículo no encontrado"
          message="El artículo que buscas no está disponible."
          linkTo="/blog"
          linkLabel="Volver al blog"
        />
      )}
      {article && (
        <article className="blog-article">
          <StorePageHeading
            eyebrow="Cuidado de uñas"
            title={article.title}
            description={article.summary}
            parentItems={[{ label: 'Blog', to: '/blog' }]}
          />
          <p className="article-meta">{article.date} · {article.author}</p>
          <img
            className="blog-article-image"
            src={article.image}
            alt={`Fotografía del artículo: ${article.title}`}
          />
          <div className="blog-article-body">
            {article.paragraphs.map((paragraph, index) => (
              <p key={`${article.slug}-${index}`}>{paragraph}</p>
            ))}
          </div>
          <Link className="service-detail-link" to="/blog">← Volver a todos los artículos</Link>
        </article>
      )}
    </div>
  )
}
