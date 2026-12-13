import axios from 'axios'
import { apiConfig } from './apiConfig.js'
import { getAuthToken, setAuthToken } from './authToken.js'

export const httpClient = axios.create({
  baseURL: apiConfig.baseUrl,
  timeout: apiConfig.timeoutMs,
  withCredentials: apiConfig.withCredentials,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

httpClient.interceptors.request.use((config) => {
  const authToken = getAuthToken()
  if (authToken) config.headers.Authorization = `Bearer ${authToken}`
  return config
})

export function normalizeHttpError(error) {
  const responseData = error.response?.data
  const responseMessage = typeof responseData === 'string'
    ? responseData
    : [responseData?.message, responseData?.detail, responseData?.title]
      .find((message) => typeof message === 'string' && message.trim())
  let message = responseMessage || error.message

  if (error.response) {
    message = responseMessage || `La solicitud falló (HTTP ${error.response.status}).`
  } else if (error.code === 'ECONNABORTED') {
    message = 'La solicitud al servidor excedió el tiempo de espera.'
  } else if (!error.request) {
    message = error.message || 'No se pudo preparar la solicitud al servidor.'
  } else {
    message = 'No fue posible conectar con el servidor. Inténtalo nuevamente.'
  }

  const normalizedError = new Error(message, { cause: error })
  normalizedError.status = error.response?.status ?? null
  normalizedError.code = error.code ?? null
  return normalizedError
}

function isCartRequest(config) {
  const url = (config?.url || '').split('?')[0].replace(/\/+$/, '')
  return url === '/api/v1/cart' || url.endsWith('/api/v1/cart')
}

function stripAuthorizationHeader(headers = {}) {
  const nextHeaders = { ...headers }
  Object.keys(nextHeaders).forEach((name) => {
    if (name.toLowerCase() === 'authorization') delete nextHeaders[name]
  })
  return nextHeaders
}

httpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const config = error.config
    const method = (config?.method || '').toLowerCase()
    const hasBearer = Boolean(
      config?.headers?.get?.('Authorization')
      || config?.headers?.Authorization
      || config?.headers?.authorization,
    )
    if (error.response?.status === 401
      && isCartRequest(config)
      && ['get', 'put', 'delete'].includes(method)
      && hasBearer
      && !config._cookieAuthRetry) {
      setAuthToken(null)
      return httpClient.request({
        ...config,
        headers: stripAuthorizationHeader(config.headers),
        _cookieAuthRetry: true,
      })
    }

    const normalizedError = normalizeHttpError(error)
    if (error.response?.status === 401 && isCartRequest(config)) {
      normalizedError.message = 'No se pudo validar tu sesión para sincronizar las reservas. Inicia sesión nuevamente.'
    }
    return Promise.reject(normalizedError)
  },
)
