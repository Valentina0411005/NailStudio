export function createInMemoryCartRepository() {
  return {
    async get() {
      return []
    },
    async replace() {
      return []
    },
    async clear() {
      return []
    },
  }
}
