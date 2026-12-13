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
      const { mapResponse: requestMapper, ...httpRequest } = request
      const response = await requestClient.request(httpRequest)
      const responseData = response.status === 204 ? null : response.data
      const responseMapper = contract?.mapResponse || requestMapper
      return typeof responseMapper === 'function'
        ? responseMapper(responseData, response, ...args)
        : responseData
    }
    return repository
  }, {})
}
