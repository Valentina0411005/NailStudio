import { createInMemoryServiceRepository } from '../../src/repositories/inMemoryServiceRepository.js'

describe('createInMemoryServiceRepository', () => {
  const service = {
    id: 'service-1',
    name: 'Manicure',
    description: 'Servicio de prueba',
    durationMinutes: 30,
    price: 0,
  }

  it('returns copies of the in-memory records', async () => {
    const repository = createInMemoryServiceRepository([service])
    const result = await repository.getAll()
    result[0].name = 'Modificado'

    expect((await repository.getById('service-1')).name).toBe('Manicure')
  })

  it('returns null when an ID is not present', async () => {
    const repository = createInMemoryServiceRepository([service])

    expect(await repository.getById('missing')).toBeNull()
  })

  it('decrements cupos and prevents overselling atomically', async () => {
    const repository = createInMemoryServiceRepository([
      { ...service, stock: 1, status: 'Disponible' },
      { ...service, id: 'service-2', name: 'Pedicure', stock: 0, status: 'Disponible' },
    ])

    await expectAsync(repository.reserveStock(['service-1', 'service-2']))
      .toBeRejectedWithError('No quedan cupos disponibles para Pedicure.')
    expect((await repository.getById('service-1')).stock).toBe(1)

    await repository.reserveStock(['service-1'])
    expect((await repository.getById('service-1')).stock).toBe(0)
    await expectAsync(repository.reserveStock(['service-1']))
      .toBeRejectedWithError('No quedan cupos disponibles para Manicure.')
  })
})
