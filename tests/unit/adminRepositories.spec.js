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
    const repository = createInMemoryPromotionRepository()
    const created = await repository.create({
      name: 'Promoción demo',
      status: 'Activa',
      originalPrice: 20000,
      promotionalPrice: 15000,
    })
    expect((await repository.getById(created.id)).name).toBe('Promoción demo')
    expect((await repository.update(created.id, { promotionalPrice: 12000 })).promotionalPrice).toBe(12000)
    await repository.setStatus(created.id, false)
    expect(await repository.getAll()).toEqual([])
    expect((await repository.getAll({ includeInactive: true }))[0].status).toBe('Inactiva')
    expect(await repository.delete(created.id)).toBe(true)
    expect(await repository.getById(created.id, { includeInactive: true })).toBeNull()
    expect(await repository.delete(created.id)).toBe(false)
  })

  it('supports user CRUD and never stores password fields', async () => {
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
    const updated = await repository.update(user.id, {
      name: 'Usuario actualizado',
      email: 'updated@example.com',
      phone: '+56 9 1234 5678',
      role: 'seller',
      status: 'Activo',
      password: 'must-not-be-retained',
    })
    expect(updated.name).toBe('Usuario actualizado')
    expect(updated.role).toBe('seller')
    expect(updated.password).toBeUndefined()
    await repository.setStatus(user.id, false)
    expect((await repository.getById(user.id)).status).toBe('Inactivo')
    expect(await repository.delete(user.id)).toBe(true)
    expect(await repository.getById(user.id)).toBeNull()
    expect(await repository.delete(user.id)).toBe(false)
  })

  it('supports category create, read, update, and delete when unused', async () => {
    const repository = createInMemoryCategoryRepository()
    const created = await repository.create({ name: 'Pedicure', description: 'Cuidado de pies' })

    expect((await repository.getById(created.id)).name).toBe('Pedicure')
    expect((await repository.update(created.id, { name: 'Pedicure spa', description: 'Cuidado completo' })).name)
      .toBe('Pedicure spa')
    expect(await repository.delete(created.id)).toEqual({ deleted: true, reason: null })
    expect(await repository.getById(created.id)).toBeNull()
  })
})
