function cloneService(service) {
  return { ...service, features: [...(service.features || [])] }
}

export function createInMemoryServiceRepository(initialServices = []) {
  const services = initialServices.map(cloneService)

  return {
    async getAll() {
      return services.map(cloneService)
    },
    async getById(id) {
      const service = services.find((item) => item.id === id)
      return service ? cloneService(service) : null
    },
    async getByCategory(categoryId) {
      return services
        .filter((service) => service.categoryId === categoryId)
        .map(cloneService)
    },
  }
}
