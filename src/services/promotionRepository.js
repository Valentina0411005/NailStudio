import { mockPromotions } from '../data/mockPromotions.js'
import { createInMemoryPromotionRepository } from '../repositories/inMemoryPromotionRepository.js'
import { selectRepository } from './repositoryProvider.js'

export const promotionRepository = selectRepository({
  moduleName: 'promotions',
  inMemoryRepository: createInMemoryPromotionRepository(mockPromotions),
})
