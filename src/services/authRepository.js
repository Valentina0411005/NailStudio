import { createInMemoryAuthRepository } from '../repositories/inMemoryAuthRepository.js'
import { selectRepository } from './repositoryProvider.js'

export const authRepository = selectRepository({
  moduleName: 'authentication',
  inMemoryRepository: createInMemoryAuthRepository(),
})
