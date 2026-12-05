import { mockCustomerProfile } from '../data/mockCustomerProfile.js'
import { createInMemoryCustomerRepository } from '../repositories/inMemoryCustomerRepository.js'

export const customerRepository = createInMemoryCustomerRepository(mockCustomerProfile)
