import { apiContracts } from '../services/apiContracts.js'

export function createRestServiceRepository({
  moduleName,
  operations,
  contracts = apiContracts,
  client,
}) {
  if (!moduleName || !Array.isArray(operations)) {
    throw new Error('El adaptador REST necesita el nombre del módulo y sus operaciones.')
  }

  return operations.reduce((repository, operationName) => {
    repository[operationName] = async (...args) => {
      const contract = contracts[moduleName]?.[operationName]
      if (typeof contract?.run === 'function') {
        return contract.run(...args)
      }
      const buildRequest = typeof contract === 'function' ? contract : contract?.buildRequest
      if (typeof buildRequest !== 'function') {
        throw new Error(
          `Contrato REST pendiente para ${moduleName}.${operationName}; coordínalo con el equipo backend.`,
        )
      }

      const request = buildRequest(...args)
      if (!request || typeof request !== 'object' || !request.method || !request.url) {
        throw new Error(`La configuración REST de ${moduleName}.${operationName} no es válida.`)
      }

      const requestClient = client ?? (await import('../services/httpClient.js')).httpClient
      const response = await requestClient.request(request)
      const responseData = response.status === 204 ? null : response.data
      return typeof contract?.mapResponse === 'function'
        ? contract.mapResponse(responseData, response, ...args)
        : responseData
    }
    return repository
  }, {})
}
