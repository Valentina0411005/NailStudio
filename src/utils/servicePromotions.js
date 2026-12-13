function localDate() {
  const date = new Date()
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

export function findActivePromotionForService(promotions, serviceId, today = localDate()) {
  return promotions.find((promotion) => (
    promotion.status === 'Activa'
    && promotion.startDate <= today
    && promotion.endDate >= today
    && Number(promotion.serviceDiscounts?.[serviceId]) > 0
  )) || null
}

export function promotionalServicePrice(price, discountPercent) {
  return Math.round(price * (1 - discountPercent / 100))
}
