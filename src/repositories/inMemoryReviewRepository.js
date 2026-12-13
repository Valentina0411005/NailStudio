function normalizeEmail(email) {
  return email.trim().toLowerCase()
}

function publicReview(review) {
  return {
    id: review.id,
    serviceId: review.serviceId,
    author: review.author,
    rating: review.rating,
    comment: review.comment,
    createdAt: review.createdAt,
  }
}

export function createInMemoryReviewRepository({ authRepository, reservationRepository }) {
  if (!authRepository || !reservationRepository) {
    throw new Error('Las reseñas requieren los repositorios de autenticación y reservas.')
  }

  const reviews = []
  let nextId = 1

  async function getReviewEligibility(serviceId) {
    const user = await authRepository.getSession()
    if (!user) {
      return { isAuthenticated: false, isEligible: false, hasReviewed: false }
    }

    const email = normalizeEmail(user.email)
    const hasCompletedReservation = (await reservationRepository.getByCustomerEmail(user.email))
      .some((reservation) => (
        reservation.status === 'Finalizada'
        && reservation.items.some((item) => item.id === serviceId)
      ))
    const hasReviewed = reviews.some(
      (review) => review.serviceId === serviceId && review.customerEmail === email,
    )

    return {
      isAuthenticated: true,
      isEligible: hasCompletedReservation && !hasReviewed,
      hasReviewed,
    }
  }

  return {
    async getByServiceId(serviceId) {
      return reviews
        .filter((review) => review.serviceId === serviceId)
        .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
        .map(publicReview)
    },
    getReviewEligibility,
    async create({ serviceId, rating, comment }) {
      const eligibility = await getReviewEligibility(serviceId)
      if (!eligibility.isAuthenticated) {
        throw new Error('Inicia sesión para dejar una reseña.')
      }
      if (eligibility.hasReviewed) {
        throw new Error('Ya dejaste una reseña para este servicio.')
      }
      if (!eligibility.isEligible) {
        throw new Error('Solo puedes reseñar un servicio después de finalizar su reserva.')
      }
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        throw new Error('Selecciona una calificación de 1 a 5 estrellas.')
      }
      if (typeof comment !== 'string' || comment.trim().length < 3 || comment.trim().length > 500) {
        throw new Error('El comentario debe tener entre 3 y 500 caracteres.')
      }

      const user = await authRepository.getSession()
      const customerEmail = normalizeEmail(user.email)
      if (reviews.some((review) => review.serviceId === serviceId && review.customerEmail === customerEmail)) {
        throw new Error('Ya dejaste una reseña para este servicio.')
      }
      const review = {
        id: `review-${nextId++}`,
        serviceId,
        customerEmail,
        author: user.fullName || `${user.firstName || ''} ${user.lastName || ''}`.trim(),
        rating,
        comment: comment.trim(),
        createdAt: new Date().toISOString(),
      }
      reviews.push(review)
      return publicReview(review)
    },
  }
}
