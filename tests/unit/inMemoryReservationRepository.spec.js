import { createInMemoryReservationRepository } from '../../src/repositories/inMemoryReservationRepository.js'

describe('in-memory reservation repository', () => {
  it('records a demonstration request without retaining credential fields', async () => {
    const serviceRepository = { reserveStock: jasmine.createSpy('reserveStock').and.resolveTo([]) }
    const repository = createInMemoryReservationRepository({ serviceRepository })
    const reservation = await repository.createDemo({
      customer: {
        firstName: 'Cliente',
        lastName: 'Ejemplo',
        email: 'cliente@example.com',
        phone: '+56 9 1234 5678',
        password: 'never-store-this',
      },
      appointment: { date: '2026-12-10', time: '10:00' },
      items: [{ id: 'manicure', name: 'Manicure', price: 18000, durationMinutes: 45 }],
      subtotal: 18000,
      discount: 0,
      total: 18000,
      paymentMethod: 'presencial',
    })
    const retrieved = await repository.getById(reservation.id)

    expect(reservation.status).toBe('Pendiente de confirmación')
    expect(reservation.paymentStatus).toBe('Pendiente')
    expect(reservation.customer.password).toBeUndefined()
    expect(retrieved.items[0].name).toBe('Manicure')
    expect(await repository.getAll()).toHaveSize(1)
    expect(serviceRepository.reserveStock).toHaveBeenCalledWith(['manicure'])
  })

  it('does not save a reservation if its cupos cannot be reserved', async () => {
    const repository = createInMemoryReservationRepository({
      serviceRepository: {
        reserveStock: () => Promise.reject(new Error('No quedan cupos disponibles.')),
      },
    })

    await expectAsync(repository.createDemo({
      customer: { firstName: 'Cliente', lastName: 'Demo', email: 'cliente@example.com' },
      appointment: { date: '2026-12-10', time: '10:00' },
      items: [{ id: 'manicure', name: 'Manicure', price: 18000, durationMinutes: 45 }],
      subtotal: 18000,
      discount: 0,
      total: 18000,
      paymentMethod: 'presencial',
    })).toBeRejectedWithError('No quedan cupos disponibles.')
    expect(await repository.getAll()).toHaveSize(0)
  })

  it('rejects an empty service selection', async () => {
    const repository = createInMemoryReservationRepository()

    await expectAsync(repository.createDemo({ items: [] }))
      .toBeRejectedWithError('Agrega al menos un servicio antes de continuar.')
  })

  it('returns only reservations matching the profile email, case-insensitively', async () => {
    const repository = createInMemoryReservationRepository()
    const details = {
      customer: { firstName: 'Cliente', lastName: 'Demo', email: 'cliente.demo@example.com' },
      appointment: { date: '2026-12-10', time: '10:00' },
      items: [{ id: 'manicure', name: 'Manicure', price: 18000, durationMinutes: 45 }],
      subtotal: 18000,
      discount: 0,
      total: 18000,
      paymentMethod: 'presencial',
    }

    await repository.createDemo(details)
    await repository.createDemo({
      ...details,
      customer: { ...details.customer, email: 'otra.persona@example.com' },
    })

    const reservations = await repository.getByCustomerEmail(' CLIENTE.DEMO@example.com ')
    expect(reservations).toHaveSize(1)
    expect(reservations[0].customer.email).toBe('cliente.demo@example.com')
  })
})
