import { mockPromotions } from '../data/mockPromotions.js'
import { createInMemoryPromotionRepository } from '../repositories/inMemoryPromotionRepository.js'

export const promotionRepository = createInMemoryPromotionRepository(mockPromotions)
