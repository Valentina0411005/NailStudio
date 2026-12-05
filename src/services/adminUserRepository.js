import { mockAdminUsers } from '../data/mockAdminUsers.js'
import { createInMemoryAdminUserRepository } from '../repositories/inMemoryAdminUserRepository.js'

export const adminUserRepository = createInMemoryAdminUserRepository(mockAdminUsers)
