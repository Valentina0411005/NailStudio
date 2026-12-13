import { createService } from '../models/service.js'

function cloneService(service) {
  return { ...service, stock: service.stock ?? 0, features: [...(service.features || [])] }
}

function createUniqueId(name, services) {
  const baseId = name
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  if (!baseId) throw new Error('El nombre del servicio es obligatorio.')

  let id = baseId
  let suffix = 2
  while (services.some((service) => service.id === id)) {
    id = `${baseId}-${suffix}`
    suffix += 1
  }
  return id
}

export function createInMemoryServiceRepository(initialServices = []) {
  const services = initialServices.map(cloneService)

  return {
    async getAll({ includeInactive = false } = {}) {
      return services
        .filter((service) => includeInactive || service.status !== 'Inactivo')
        .map(cloneService)
    },
    async getById(id, { includeInactive = false } = {}) {
      const service = services.find((item) => item.id === id)
      return service && (includeInactive || service.status !== 'Inactivo') ? cloneService(service) : null
    },
    async getByCategory(categoryId, { includeInactive = false } = {}) {
      return services
        .filter((service) => service.categoryId === categoryId && (includeInactive || service.status !== 'Inactivo'))
        .map(cloneService)
    },
    async create(serviceData) {
      const service = createService({
        ...serviceData,
        id: createUniqueId(serviceData.name, services),
        name: serviceData.name.trim(),
        description: serviceData.description.trim(),
        fullDescription: serviceData.fullDescription.trim(),
        image: serviceData.image.trim(),
        categoryName: serviceData.categoryName.trim(),
      })
      services.push(service)
      return cloneService(service)
    },
    async update(id, updates) {
      const index = services.findIndex((service) => service.id === id)
      if (index < 0) throw new Error('No se encontró el servicio que quieres editar.')

      const mergedService = { ...services[index], ...updates, id }
      const service = createService({
        ...mergedService,
        name: mergedService.name.trim(),
        description: mergedService.description.trim(),
        fullDescription: mergedService.fullDescription.trim(),
        image: mergedService.image.trim(),
        categoryName: mergedService.categoryName.trim(),
      })
      services[index] = service
      return cloneService(service)
    },
    async setStatus(id, isActive) {
      const service = services.find((item) => item.id === id)
      if (!service) throw new Error('No se encontró el servicio seleccionado.')
      service.status = isActive ? 'Disponible' : 'Inactivo'
      return cloneService(service)
    },
    async reserveStock(serviceIds) {
      if (!Array.isArray(serviceIds) || serviceIds.length === 0) {
        throw new Error('Selecciona al menos un servicio para reservar.')
      }

      const quantities = new Map()
      serviceIds.forEach((id) => quantities.set(id, (quantities.get(id) || 0) + 1))
      const servicesToReserve = [...quantities].map(([id, quantity]) => {
        const service = services.find((item) => item.id === id)
        if (!service || service.status === 'Inactivo') {
          throw new Error('Uno de los servicios seleccionados ya no está disponible.')
        }
        if (!Number.isInteger(service.stock) || service.stock < quantity) {
          throw new Error(`No quedan cupos disponibles para ${service.name}.`)
        }
        return { service, quantity }
      })

      servicesToReserve.forEach(({ service, quantity }) => {
        service.stock -= quantity
      })
      return servicesToReserve.map(({ service }) => cloneService(service))
    },
    async delete(id) {
      const index = services.findIndex((service) => service.id === id)
      if (index < 0) return false
      services.splice(index, 1)
      return true
    },
    async updateCategoryName(categoryId, categoryName) {
      services.forEach((service) => {
        if (service.categoryId === categoryId) service.categoryName = categoryName
      })
    },
  }
}
