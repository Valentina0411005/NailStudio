import { calculateCartTotals } from '../../src/utils/cartTotals.js'

describe('calculateCartTotals', () => {
  const items = [
    { id: 'service-1', price: 18000 },
    { id: 'service-2', price: 26000 },
  ]

  it('calculates the subtotal without arbitrary service quantities', () => {
    expect(calculateCartTotals(items)).toEqual({
      subtotal: 44000,
      discount: 0,
      total: 44000,
    })
  })

  it('applies only the explicit demonstration discount', () => {
    expect(calculateCartTotals(items, true)).toEqual({
      subtotal: 44000,
      discount: 4400,
      total: 39600,
    })
  })

  it('applies an API promotion only to its selected service', () => {
    expect(calculateCartTotals(items, false, {
      serviceId: 'service-1',
      discountPercent: 15,
    })).toEqual({
      subtotal: 44000,
      discount: 2700,
      total: 41300,
    })
  })

  it('returns zero totals for an empty cart', () => {
    expect(calculateCartTotals([])).toEqual({
      subtotal: 0,
      discount: 0,
      total: 0,
    })
  })
})
