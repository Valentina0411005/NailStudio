import { apiConfig } from './apiConfig.js'
import { createRestServiceRepository } from '../repositories/restServiceRepository.js'

export function selectRepository({
  moduleName,
  inMemoryRepository,
  dataSource = apiConfig.dataSource,
  restModules = apiConfig.restModules,
  contracts,
  client,
}) {
  if (dataSource === 'memory') return inMemoryRepository
  if (dataSource !== 'rest') {
    throw new Error(`Fuente de datos no admitida: ${dataSource}.`)
  }
  if (restModules && !restModules.includes(moduleName)) return inMemoryRepository

  return createRestServiceRepository({
    moduleName,
    operations: Object.keys(inMemoryRepository),
    ...(contracts ? { contracts } : {}),
    ...(client ? { client } : {}),
  })
}
