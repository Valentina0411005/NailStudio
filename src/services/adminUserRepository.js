import { mockAdminUsers } from '../data/mockAdminUsers.js'
import { createInMemoryAdminUserRepository } from '../repositories/inMemoryAdminUserRepository.js'
import { selectRepository } from './repositoryProvider.js'

export const adminUserRepository = selectRepository({
  moduleName: 'users',
  inMemoryRepository: createInMemoryAdminUserRepository(mockAdminUsers),
})
