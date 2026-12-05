export function createInMemoryPromotionRepository(initialPromotions = []) {
  const promotions = initialPromotions.map((promotion) => ({ ...promotion }))

  return {
    async getAll() {
      return promotions.map((promotion) => ({ ...promotion }))
    },
    async getById(id) {
      const promotion = promotions.find((item) => item.id === id)
      return promotion ? { ...promotion } : null
    },
  }
}
