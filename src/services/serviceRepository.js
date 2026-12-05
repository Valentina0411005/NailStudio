import { mockServices } from '../data/mockServices.js'
import { createInMemoryServiceRepository } from '../repositories/inMemoryServiceRepository.js'

export const serviceRepository = createInMemoryServiceRepository(mockServices)
