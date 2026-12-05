export function createInMemoryServiceRepository(initialServices = []) {
  const services = initialServices.map((service) => ({ ...service }))

  return {
    async getAll() {
      return services.map((service) => ({ ...service }))
    },
    async getById(id) {
      const service = services.find((item) => item.id === id)
      return service ? { ...service } : null
    },
  }
}
