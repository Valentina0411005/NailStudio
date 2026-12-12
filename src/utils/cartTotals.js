import { apiConfig } from '../services/apiConfig.js'

export const DEMO_DISCOUNT_RATE = 0.1

export function calculateCartTotals(items, demoDiscountApplied = false) {
  const subtotal = items.reduce((sum, item) => sum + item.price, 0)
  const discount = apiConfig.dataSource === 'memory' && demoDiscountApplied
    ? Math.round(subtotal * DEMO_DISCOUNT_RATE)
    : 0

  return {
    subtotal,
    discount,
    total: subtotal - discount,
  }
}
