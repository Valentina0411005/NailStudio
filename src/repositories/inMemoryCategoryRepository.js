export function createInMemoryCategoryRepository(initialCategories = []) {
  const categories = initialCategories.map((category) => ({ ...category }))

  return {
    async getAll() {
      return categories.map((category) => ({ ...category }))
    },
    async getById(id) {
      const category = categories.find((item) => item.id === id)
      return category ? { ...category } : null
    },
  }
}
