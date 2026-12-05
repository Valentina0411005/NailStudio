function createUniqueId(name, categories) {
  const baseId = name
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  if (!baseId) throw new Error('El nombre de la categoría es obligatorio.')

  let id = baseId
  let suffix = 2
  while (categories.some((category) => category.id === id)) {
    id = `${baseId}-${suffix}`
    suffix += 1
  }
  return id
}

export function createInMemoryCategoryRepository(initialCategories = [], getServicesByCategory) {
  const categories = initialCategories.map((category) => ({ ...category }))

  return {
    async getAll() {
      return categories.map((category) => ({ ...category }))
    },
    async getById(id) {
      const category = categories.find((item) => item.id === id)
      return category ? { ...category } : null
    },
    async create(categoryData) {
      const category = {
        id: createUniqueId(categoryData.name, categories),
        name: categoryData.name.trim(),
        description: categoryData.description.trim(),
      }
      categories.push(category)
      return { ...category }
    },
    async update(id, updates) {
      const category = categories.find((item) => item.id === id)
      if (!category) throw new Error('No se encontró la categoría que quieres editar.')
      Object.assign(category, {
        name: updates.name.trim(),
        description: updates.description.trim(),
      })
      return { ...category }
    },
    async delete(id) {
      const index = categories.findIndex((category) => category.id === id)
      if (index < 0) return { deleted: false, reason: 'not-found' }
      const services = getServicesByCategory ? await getServicesByCategory(id) : []
      if (services.length > 0) return { deleted: false, reason: 'in-use' }
      categories.splice(index, 1)
      return { deleted: true, reason: null }
    },
  }
}
