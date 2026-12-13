import { createInMemoryPaymentRepository } from '../repositories/inMemoryPaymentRepository.js'
import { selectRepository } from './repositoryProvider.js'

export const paymentRepository = selectRepository({
  moduleName: 'payments',
  inMemoryRepository: createInMemoryPaymentRepository(),
})
