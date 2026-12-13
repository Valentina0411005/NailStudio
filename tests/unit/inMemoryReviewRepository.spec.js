import { createInMemoryReviewRepository } from '../../src/repositories/inMemoryReviewRepository.js'

describe('in-memory review repository', () => {
  it('only accepts one review per customer after a matching reservation is finalized', async () => {
    const user = {
      firstName: 'Cliente',
      lastName: 'Reseña',
      fullName: 'Cliente Reseña',
      email: 'cliente-resena@example.com',
    }
    const reservation = {
      status: 'Confirmada',
      items: [{ id: 'manicure' }],
    }
    const repository = createInMemoryReviewRepository({
      authRepository: { getSession: async () => user },
      reservationRepository: { getByCustomerEmail: async () => [reservation] },
    })

    expect(await repository.getReviewEligibility('manicure')).toEqual({
      isAuthenticated: true,
      isEligible: false,
      hasReviewed: false,
    })
    reservation.status = 'Finalizada'
    expect(await repository.getReviewEligibility('manicure')).toEqual({
      isAuthenticated: true,
      isEligible: true,
      hasReviewed: false,
    })

    const review = await repository.create({
      serviceId: 'manicure',
      rating: 5,
      comment: 'Excelente atención y resultado.',
    })
    expect(review).toEqual(jasmine.objectContaining({
      serviceId: 'manicure',
      author: 'Cliente Reseña',
      rating: 5,
      comment: 'Excelente atención y resultado.',
    }))
    expect(review.customerEmail).toBeUndefined()
    await expectAsync(repository.create({
      serviceId: 'manicure',
      rating: 4,
      comment: 'Una segunda reseña.',
    })).toBeRejectedWithError('Ya dejaste una reseña para este servicio.')
  })

  it('requires a customer session and validates rating and comment length', async () => {
    let user = null
    const repository = createInMemoryReviewRepository({
      authRepository: { getSession: async () => user },
      reservationRepository: {
        getByCustomerEmail: async () => [{ status: 'Finalizada', items: [{ id: 'manicure' }] }],
      },
    })

    await expectAsync(repository.create({ serviceId: 'manicure', rating: 5, comment: 'Muy bueno' }))
      .toBeRejectedWithError('Inicia sesión para dejar una reseña.')

    user = { email: 'cliente@example.com', fullName: 'Cliente' }
    await expectAsync(repository.create({ serviceId: 'manicure', rating: 0, comment: 'Muy bueno' }))
      .toBeRejectedWithError('Selecciona una calificación de 1 a 5 estrellas.')
    await expectAsync(repository.create({ serviceId: 'manicure', rating: 5, comment: 'ok' }))
      .toBeRejectedWithError('El comentario debe tener entre 3 y 500 caracteres.')
  })
})
