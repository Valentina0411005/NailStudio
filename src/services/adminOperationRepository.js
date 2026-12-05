import { mockAdminOperations } from '../data/mockAdminOperations.js'
import { createInMemoryAdminOperationRepository } from '../repositories/inMemoryAdminOperationRepository.js'
import { selectRepository } from './repositoryProvider.js'

export const adminOperationRepository = selectRepository({
  moduleName: 'operations',
  inMemoryRepository: createInMemoryAdminOperationRepository(mockAdminOperations),
})
