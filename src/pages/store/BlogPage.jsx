import { useCallback } from 'react'
import { ArticleCard } from '../../components/ArticleCard.jsx'
import { ErrorState } from '../../components/ErrorState.jsx'
import { LoadingState } from '../../components/LoadingState.jsx'
import { StorePageHeading } from '../../components/StorePageHeading.jsx'
import { useAsyncData } from '../../hooks/useAsyncData.js'
import { articleRepository } from '../../services/articleRepository.js'

export function BlogPage() {
  const loadArticles = useCallback(() => articleRepository.getAll(), [])
  const { data: articles, isLoading, error } = useAsyncData(loadArticles)

  return (
    <div className="content-container store-page-content">
      <StorePageHeading
        eyebrow="Ideas e inspiración"
        title="Blog NailStudio"
        description="Artículos demostrativos con recomendaciones generales para el cuidado de uñas."
      />
      {isLoading && <LoadingState label="Cargando artículos..." />}
      {error && <ErrorState error={error} />}
      {articles && (
        <div className="row g-4">
          {articles.map((article) => (
            <div className="col-md-6" key={article.slug}>
              <ArticleCard article={article} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
