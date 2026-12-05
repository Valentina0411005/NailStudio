function cloneArticle(article) {
  return { ...article, paragraphs: [...article.paragraphs] }
}

export function createInMemoryArticleRepository(initialArticles = []) {
  const articles = initialArticles.map(cloneArticle)

  return {
    async getAll() {
      return articles.map(cloneArticle)
    },
    async getBySlug(slug) {
      const article = articles.find((item) => item.slug === slug)
      return article ? cloneArticle(article) : null
    },
  }
}
