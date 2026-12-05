import { mockAdminOperations } from '../data/mockAdminOperations.js'
import { createInMemoryAdminOperationRepository } from '../repositories/inMemoryAdminOperationRepository.js'

export const adminOperationRepository = createInMemoryAdminOperationRepository(mockAdminOperations)
