import { createInMemoryAdminUserRepository } from '../../src/repositories/inMemoryAdminUserRepository.js'
import { createInMemoryCategoryRepository } from '../../src/repositories/inMemoryCategoryRepository.js'
import { createInMemoryPromotionRepository } from '../../src/repositories/inMemoryPromotionRepository.js'
import { createInMemoryServiceRepository } from '../../src/repositories/inMemoryServiceRepository.js'

const serviceFixture = {
  id: 'existing-service',
  name: 'Manicure existente',
  description: 'Descripción breve',
  fullDescription: 'Descripción completa',
  durationMinutes: 45,
  price: 18000,
  image: '/demo/manicure.jpg',
  categoryId: 'manicure',
  categoryName: 'Manicure',
  features: ['Preparación'],
  status: 'Disponible',
}

describe('administrative in-memory repositories', () => {
  it('creates, updates, deactivates, and deletes services without hiding inactive admin records', async () => {
    const repository = createInMemoryServiceRepository([serviceFixture])
    const created = await repository.create({
      ...serviceFixture,
      id: undefined,
      name: '  Nail art  ',
    })

    expect(created.id).toBe('nail-art')
    expect((await repository.update(created.id, { price: 22000 })).price).toBe(22000)
    await repository.setStatus(created.id, false)
    expect(await repository.getById(created.id)).toBeNull()
    expect((await repository.getAll({ includeInactive: true })).length).toBe(2)
    expect(await repository.delete(created.id)).toBe(true)
    expect(await repository.delete('missing')).toBe(false)
  })

  it('prevents deleting categories that still have services', async () => {
    let hasServices = true
    const repository = createInMemoryCategoryRepository(
      [{ id: 'manicure', name: 'Manicure', description: 'Cuidado de manos' }],
      async () => hasServices ? [serviceFixture] : [],
    )

    expect(await repository.delete('manicure')).toEqual({ deleted: false, reason: 'in-use' })
    hasServices = false
    expect(await repository.delete('manicure')).toEqual({ deleted: true, reason: null })
  })

  it('keeps deactivated promotions available to administration but hides them from public queries', async () => {
    const repository = createInMemoryPromotionRepository([{
      id: 'demo-promotion',
      name: 'Promoción demo',
      status: 'Activa',
    }])

    await repository.setStatus('demo-promotion', false)
    expect(await repository.getAll()).toEqual([])
    expect((await repository.getAll({ includeInactive: true }))[0].status).toBe('Inactiva')
  })

  it('does not store password fields in administrative user records', async () => {
    const repository = createInMemoryAdminUserRepository()
    const user = await repository.create({
      name: 'Usuario demo',
      email: 'demo@example.com',
      phone: '+56 9 1234 5678',
      role: 'customer',
      password: 'must-not-be-retained',
    })

    expect(user.password).toBeUndefined()
    expect((await repository.getById(user.id)).password).toBeUndefined()
  })
})
