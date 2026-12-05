import { createInMemoryContactRepository } from '../repositories/inMemoryContactRepository.js'
import { selectRepository } from './repositoryProvider.js'

export const contactRepository = selectRepository({
  moduleName: 'contact',
  inMemoryRepository: createInMemoryContactRepository(),
})
