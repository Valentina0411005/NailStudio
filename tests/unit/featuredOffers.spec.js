import { mockPromotions } from '../../src/data/mockPromotions.js'
import { mockServices } from '../../src/data/mockServices.js'
import { buildFeaturedOffers } from '../../src/utils/featuredOffers.js'

describe('featured service offers', () => {
  it('shows the five requested services with their configured discounts and current prices', () => {
    const offers = buildFeaturedOffers(mockServices, mockPromotions)

    expect(offers.map((offer) => offer.name)).toEqual([
      'Kapping gel',
      'Nail art',
      'Uñas de polygel',
      'Reparación de uñas',
      'Pedicure spa',
    ])
    expect(offers.map((offer) => offer.discountPercent)).toEqual([15, 5, 20, 5, 15])
    expect(offers.map((offer) => offer.promotionalPrice)).toEqual([
      23800,
      11400,
      28800,
      6650,
      28900,
    ])
    expect(offers[0]).toEqual(jasmine.objectContaining({
      promotionId: 'momento-manicure',
      serviceId: 'kapping-gel',
      durationMinutes: 90,
    }))
  })

  it('shows published discounts for any catalog service instead of requiring a fixed set', () => {
    const promotion = {
      ...mockPromotions[0],
      serviceDiscounts: { 'manicure-rusa': 15 },
    }

    expect(buildFeaturedOffers(mockServices, [promotion], '2026-06-01').map((offer) => offer.serviceId))
      .toEqual(['manicure-rusa'])
  })

  it('creates only one offer when active promotions have the same discount for a service', () => {
    const firstPromotion = {
      ...mockPromotions[0],
      id: 'a-promotion',
      serviceDiscounts: { 'kapping-gel': 15 },
    }
    const duplicatePromotion = {
      ...mockPromotions[1],
      id: 'b-promotion',
      serviceDiscounts: { 'kapping-gel': 15 },
    }
    const offers = buildFeaturedOffers(
      mockServices,
      [duplicatePromotion, firstPromotion],
      '2026-06-01',
    )

    expect(offers.map((offer) => offer.serviceId)).toEqual(['kapping-gel'])
    expect(offers[0].promotionId).toBe('a-promotion')
  })

  it('excludes inactive and out-of-date promotions and returns an empty list when none apply', () => {
    const inactivePromotion = { ...mockPromotions[0], status: 'Inactiva' }
    const expiredPromotion = { ...mockPromotions[1], endDate: '2025-12-31' }

    expect(buildFeaturedOffers(mockServices, [inactivePromotion, expiredPromotion], '2026-06-01'))
      .toEqual([])
  })
})
