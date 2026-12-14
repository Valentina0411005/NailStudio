const preferredServiceOrder = [
  'kapping-gel',
  'nail-art',
  'unas-polygel',
  'reparacion-unas',
  'pedicure-spa',
]
const supportedDiscounts = new Set([5, 15, 20])

export function buildFeaturedOffers(services, promotions, today = new Date().toISOString().slice(0, 10)) {
  const servicesById = new Map(services.map((service) => [service.id, service]))
  const promotionByServiceId = new Map()
  const currentPromotions = promotions
    .filter((promotion) =>
      promotion.status?.toLowerCase() === 'activa'
      && promotion.startDate <= today
      && promotion.endDate >= today)
    .sort((first, second) => first.id.localeCompare(second.id))

  currentPromotions.forEach((promotion) => {
    Object.entries(promotion.serviceDiscounts || {}).forEach(([serviceId, rawDiscount]) => {
      if (!servicesById.has(serviceId)) return

      const discountPercent = Number(rawDiscount)
      if (!supportedDiscounts.has(discountPercent)) {
        throw new Error(`El descuento configurado para ${serviceId} no es válido.`)
      }

      const existing = promotionByServiceId.get(serviceId)
      if (existing && existing.discountPercent !== discountPercent) {
        throw new Error(`Hay descuentos distintos configurados para ${serviceId}.`)
      }
      if (!existing) promotionByServiceId.set(serviceId, { promotion, discountPercent })
    })
  })

  const orderedServices = [...services].sort((first, second) => {
    const firstIndex = preferredServiceOrder.indexOf(first.id)
    const secondIndex = preferredServiceOrder.indexOf(second.id)
    return (firstIndex < 0 ? preferredServiceOrder.length : firstIndex)
      - (secondIndex < 0 ? preferredServiceOrder.length : secondIndex)
  })

  return orderedServices.flatMap((service) => {
    const offer = promotionByServiceId.get(service.id)
    if (!offer) return []
    if (!Number.isInteger(service.price) || service.price <= 0) {
      throw new Error(`El precio de ${service.name} no es válido.`)
    }

    return [{
      id: `${offer.promotion.id}-${service.id}`,
      serviceId: service.id,
      promotionId: offer.promotion.id,
      promotionName: offer.promotion.name,
      name: service.name,
      description: service.description,
      image: service.image,
      displayImage: service.displayImage,
      durationMinutes: service.durationMinutes,
      originalPrice: service.price,
      promotionalPrice: Math.round(service.price * (100 - offer.discountPercent) / 100),
      discountPercent: offer.discountPercent,
      status: offer.promotion.status,
      startDate: offer.promotion.startDate,
      endDate: offer.promotion.endDate,
    }]
  })
}
