import { createInMemoryCartRepository } from '../repositories/inMemoryCartRepository.js'
import { selectRepository } from './repositoryProvider.js'

export const cartRepository = selectRepository({
  moduleName: 'cart',
  inMemoryRepository: createInMemoryCartRepository(),
})
