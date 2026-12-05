import { mockCategories } from '../data/mockCategories.js'
import { createInMemoryCategoryRepository } from '../repositories/inMemoryCategoryRepository.js'
import { selectRepository } from './repositoryProvider.js'
import { serviceRepository } from './serviceRepository.js'

export const categoryRepository = selectRepository({
  moduleName: 'categories',
  inMemoryRepository: createInMemoryCategoryRepository(
    mockCategories,
    (categoryId) => serviceRepository.getByCategory(categoryId, { includeInactive: true }),
  ),
})
