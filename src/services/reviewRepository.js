import { createInMemoryReviewRepository } from '../repositories/inMemoryReviewRepository.js'
import { authRepository } from './authRepository.js'
import { reservationRepository } from './reservationRepository.js'
import { selectRepository } from './repositoryProvider.js'

export const reviewRepository = selectRepository({
  moduleName: 'reviews',
  inMemoryRepository: createInMemoryReviewRepository({ authRepository, reservationRepository }),
})
