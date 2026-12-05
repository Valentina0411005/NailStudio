import { mockServices } from '../../src/data/mockServices.js'

describe('mock public service catalog', () => {
  it('contains exactly the requested 12 services and does not duplicate Manicure rusa', () => {
    expect(mockServices.length).toBe(12)
    expect(mockServices.filter((service) => service.name === 'Manicure rusa').length).toBe(1)
  })

  it('has seven manicure services, three pedicures, and two additional services', () => {
    const countByCategory = (categoryId) =>
      mockServices.filter((service) => service.categoryId === categoryId).length

    expect(countByCategory('manicure')).toBe(7)
    expect(countByCategory('pedicure')).toBe(3)
    expect(countByCategory('adicionales')).toBe(2)
  })

  it('provides an image, demo price, duration, category, and status for every service', () => {
    mockServices.forEach((service) => {
      expect(service.image).toBeTruthy()
      expect(service.price).toBeGreaterThan(0)
      expect(service.durationMinutes).toBeGreaterThan(0)
      expect(service.categoryName).toBeTruthy()
      expect(service.status).toBeTruthy()
    })
  })
})
