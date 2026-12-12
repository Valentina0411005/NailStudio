export function createApiConfig(environment = {}) {
  const dataSource = environment.VITE_DATA_SOURCE || 'memory'
  if (!['memory', 'rest'].includes(dataSource)) {
    throw new Error('VITE_DATA_SOURCE debe ser "memory" o "rest".')
  }

  const baseUrl = (environment.VITE_API_BASE_URL || '').trim()
  const restModules = (environment.VITE_REST_MODULES || '')
    .split(',')
    .map((moduleName) => moduleName.trim())
    .filter(Boolean)
  if (dataSource === 'rest' && !baseUrl) {
    throw new Error('Configura VITE_API_BASE_URL antes de seleccionar VITE_DATA_SOURCE=rest.')
  }

  return Object.freeze({
    dataSource,
    baseUrl,
    restModules: restModules.length ? Object.freeze(restModules) : null,
    googleClientId: (environment.VITE_GOOGLE_CLIENT_ID || '').trim(),
    timeoutMs: 10000,
    withCredentials: environment.VITE_API_WITH_CREDENTIALS !== 'false',
  })
}

export const apiConfig = createApiConfig(import.meta.env)
