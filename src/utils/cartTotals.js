export const DEMO_DISCOUNT_RATE = 0.1

export function calculateCartTotals(items, demoDiscountApplied = false, appliedPromotion = null) {
  const subtotal = items.reduce((sum, item) => sum + item.price, 0)
  const discountedItem = appliedPromotion
    ? items.find((item) => item.id === appliedPromotion.serviceId)
    : null
  const discount = discountedItem
    ? Math.round(discountedItem.price * appliedPromotion.discountPercent / 100)
    : demoDiscountApplied
      ? Math.round(subtotal * DEMO_DISCOUNT_RATE)
      : 0

  return {
    subtotal,
    discount,
    total: subtotal - discount,
  }
}
