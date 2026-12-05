import { mockCategories } from '../data/mockCategories.js'
import { createInMemoryCategoryRepository } from '../repositories/inMemoryCategoryRepository.js'

export const categoryRepository = createInMemoryCategoryRepository(mockCategories)
