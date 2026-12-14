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

  it('fails visibly when a requested service has no active offer', () => {
    expect(() => buildFeaturedOffers(mockServices, [])).toThrowError(
      'No hay una promoción activa para Kapping gel.',
    )
  })
})
