import { mockCustomerProfile } from '../data/mockCustomerProfile.js'
import { createInMemoryCustomerRepository } from '../repositories/inMemoryCustomerRepository.js'
import { selectRepository } from './repositoryProvider.js'

export const customerRepository = selectRepository({
  moduleName: 'customerProfile',
  inMemoryRepository: createInMemoryCustomerRepository(mockCustomerProfile),
})
