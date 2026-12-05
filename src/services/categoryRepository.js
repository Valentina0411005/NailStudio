import { mockCategories } from '../data/mockCategories.js'
import { createInMemoryCategoryRepository } from '../repositories/inMemoryCategoryRepository.js'
import { serviceRepository } from './serviceRepository.js'

export const categoryRepository = createInMemoryCategoryRepository(
  mockCategories,
  (categoryId) => serviceRepository.getByCategory(categoryId, { includeInactive: true }),
)
