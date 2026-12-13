export function createInMemoryCartRepository() {
  let items = []

  return {
    async getAll() {
      return [...items]
    },
    async replace(nextItems) {
      items = [...nextItems]
      return [...items]
    },
    async clear() {
      items = []
      return []
    },
  }
}
