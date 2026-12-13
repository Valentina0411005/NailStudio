import {
  findActivePromotionForService,
  promotionalServicePrice,
} from '../../src/utils/servicePromotions.js'

describe('service promotion pricing', () => {
  const activePromotion = {
    id: 'special-manicure',
    status: 'Activa',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    serviceDiscounts: { 'kapping-gel': 15 },
  }

  it('finds an active promotion for the selected service and ignores inactive or out-of-date offers', () => {
    expect(findActivePromotionForService([activePromotion], 'kapping-gel', '2026-06-01'))
      .toBe(activePromotion)
    expect(findActivePromotionForService([activePromotion], 'kapping-gel', '2027-01-01'))
      .toBeNull()
    expect(findActivePromotionForService([
      { ...activePromotion, status: 'Inactiva' },
    ], 'kapping-gel', '2026-06-01')).toBeNull()
  })

  it('calculates the catalog price after the configured percentage discount', () => {
    expect(promotionalServicePrice(28000, 15)).toBe(23800)
  })
})
