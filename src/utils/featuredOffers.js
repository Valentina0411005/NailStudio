const featuredServiceIds = [
  'kapping-gel',
  'nail-art',
  'unas-polygel',
  'reparacion-unas',
  'pedicure-spa',
]
const supportedDiscounts = new Set([5, 15, 20])

export function buildFeaturedOffers(services, promotions) {
  const servicesById = new Map(services.map((service) => [service.id, service]))
  const promotionByServiceId = new Map()

  promotions.forEach((promotion) => {
    Object.entries(promotion.serviceDiscounts || {}).forEach(([serviceId, rawDiscount]) => {
      if (!featuredServiceIds.includes(serviceId)) return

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

  return featuredServiceIds.map((serviceId) => {
    const service = servicesById.get(serviceId)
    if (!service) throw new Error(`No se encontró el servicio ${serviceId} en el catálogo.`)

    const offer = promotionByServiceId.get(serviceId)
    if (!offer) throw new Error(`No hay una promoción activa para ${service.name}.`)
    if (!Number.isInteger(service.price) || service.price <= 0) {
      throw new Error(`El precio de ${service.name} no es válido.`)
    }

    return {
      id: `${offer.promotion.id}-${service.id}`,
      serviceId,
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
    }
  })
}
