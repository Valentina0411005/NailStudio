export function createInMemoryPromotionRepository(initialPromotions = []) {
  const promotions = initialPromotions.map((promotion) => ({ ...promotion }))

  return {
    async getAll({ includeInactive = false } = {}) {
      return promotions
        .filter((promotion) => includeInactive || promotion.status !== 'Inactiva')
        .map((promotion) => ({ ...promotion }))
    },
    async getById(id, { includeInactive = false } = {}) {
      const promotion = promotions.find((item) => item.id === id)
      return promotion && (includeInactive || promotion.status !== 'Inactiva') ? { ...promotion } : null
    },
    async create(promotionData) {
      const promotion = {
        ...promotionData,
        id: createUniqueId(promotionData.name, promotions),
      }
      promotions.push(promotion)
      return { ...promotion }
    },
    async update(id, updates) {
      const index = promotions.findIndex((promotion) => promotion.id === id)
      if (index < 0) throw new Error('No se encontró la promoción que quieres editar.')
      promotions[index] = { ...promotions[index], ...updates, id }
      return { ...promotions[index] }
    },
    async setStatus(id, isActive) {
      const promotion = promotions.find((item) => item.id === id)
      if (!promotion) throw new Error('No se encontró la promoción seleccionada.')
      promotion.status = isActive ? 'Activa' : 'Inactiva'
      return { ...promotion }
    },
    async delete(id) {
      const index = promotions.findIndex((promotion) => promotion.id === id)
      if (index < 0) return false
      promotions.splice(index, 1)
      return true
    },
  }
}

function createUniqueId(name, promotions) {
  const baseId = name
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  if (!baseId) throw new Error('El nombre de la promoción es obligatorio.')

  let id = baseId
  let suffix = 2
  while (promotions.some((promotion) => promotion.id === id)) {
    id = `${baseId}-${suffix}`
    suffix += 1
  }
  return id
}
