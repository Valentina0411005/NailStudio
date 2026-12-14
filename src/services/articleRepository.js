import { mockArticles } from '../data/mockArticles.js'
import { createInMemoryArticleRepository } from '../repositories/inMemoryArticleRepository.js'

export const articleRepository = createInMemoryArticleRepository(mockArticles)
