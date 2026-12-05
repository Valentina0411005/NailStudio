import axios from 'axios'
import { apiConfig } from './apiConfig.js'

export const httpClient = axios.create({
  baseURL: apiConfig.baseUrl,
  timeout: apiConfig.timeoutMs,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

httpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || error.message || 'Error de comunicación HTTP.'
    const normalizedError = new Error(message, { cause: error })
    normalizedError.status = error.response?.status ?? null
    normalizedError.code = error.code ?? null
    return Promise.reject(normalizedError)
  },
)
