import { mockArticles } from '../data/mockArticles.js'
import { createInMemoryArticleRepository } from '../repositories/inMemoryArticleRepository.js'
import { selectRepository } from './repositoryProvider.js'

export const articleRepository = selectRepository({
  moduleName: 'articles',
  inMemoryRepository: createInMemoryArticleRepository(mockArticles),
})
