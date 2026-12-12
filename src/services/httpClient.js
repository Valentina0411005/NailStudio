import axios from 'axios'
import { apiConfig } from './apiConfig.js'
import { getAuthToken } from './authToken.js'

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

httpClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(normalizeHttpError(error)),
)
