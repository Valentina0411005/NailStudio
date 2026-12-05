import { createRestServiceRepository } from '../repositories/restServiceRepository.js'

const futureRestOperations = Object.freeze({
  authentication: ['login', 'register', 'logout', 'getSession'],
  availability: ['getAvailability'],
  payments: ['getPaymentStatus'],
  reports: ['getDashboard', 'getOperations'],
})

export function createFutureRestRepositories(options = {}) {
  return Object.fromEntries(
    Object.entries(futureRestOperations).map(([moduleName, operations]) => [
      moduleName,
      createRestServiceRepository({ ...options, moduleName, operations }),
    ]),
  )
}
