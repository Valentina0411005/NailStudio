import { mockServices } from '../data/mockServices.js'
import { createInMemoryServiceRepository } from '../repositories/inMemoryServiceRepository.js'
import { selectRepository } from './repositoryProvider.js'

export const serviceRepository = selectRepository({
  moduleName: 'services',
  inMemoryRepository: createInMemoryServiceRepository(mockServices),
})
