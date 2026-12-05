import { httpClient } from '../services/httpClient.js'

export function createRestServiceRepository({ resourcePath, client = httpClient }) {
  if (typeof resourcePath !== 'string' || resourcePath.trim() === '') {
    throw new Error('resourcePath debe definirse cuando se acuerde el contrato REST.')
  }

  return {
    async getAll() {
      const response = await client.get(resourcePath)
      return response.data
    },
    async getById(id) {
      const response = await client.get(`${resourcePath}/${encodeURIComponent(id)}`)
      return response.data
    },
  }
}
