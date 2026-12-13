import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Alert } from './ui/Alert.jsx'
import { Card } from './ui/Card.jsx'
import { LoadingState } from './LoadingState.jsx'
import { reviewRepository } from '../services/reviewRepository.js'

function formatReviewDate(value) {
  return new Date(value).toLocaleDateString('es-CL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function ServiceReviews({ serviceId }) {
  const location = useLocation()
  const [state, setState] = useState({
    isLoading: true,
    error: null,
    reviews: [],
    eligibility: null,
  })
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    let active = true
    Promise.all([
      reviewRepository.getByServiceId(serviceId),
      reviewRepository.getReviewEligibility(serviceId),
    ])
      .then(([reviews, eligibility]) => {
        if (active) setState({ isLoading: false, error: null, reviews, eligibility })
      })
      .catch((error) => {
        if (active) setState({ isLoading: false, error, reviews: [], eligibility: null })
      })

    return () => {
      active = false
    }
  }, [serviceId])

  async function submitReview(event) {
    event.preventDefault()
    setSubmitError('')
    setIsSubmitting(true)
    try {
      const review = await reviewRepository.create({ serviceId, rating, comment })
      setState((current) => ({
        ...current,
        reviews: [review, ...current.reviews],
        eligibility: { ...current.eligibility, isEligible: false, hasReviewed: true },
      }))
      setComment('')
    } catch (error) {
      setSubmitError(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const averageRating = state.reviews.length
    ? state.reviews.reduce((sum, review) => sum + review.rating, 0) / state.reviews.length
    : 0

  return (
    <section className="service-reviews-section" aria-labelledby="service-reviews-heading">
      <h2 id="service-reviews-heading">Reseñas de clientas</h2>
      {state.isLoading && <LoadingState label="Cargando reseñas..." />}
      {state.error && <Alert variant="danger">No se pudieron cargar las reseñas: {state.error.message}</Alert>}
      {!state.isLoading && !state.error && (
        <>
          {state.reviews.length > 0 ? (
            <div className="service-review-list">
              <p>
                <strong>{averageRating.toFixed(1)} de 5</strong>
                {' · '}
                {state.reviews.length} {state.reviews.length === 1 ? 'reseña' : 'reseñas'}
              </p>
              {state.reviews.map((review) => (
                <Card className="service-review-card" key={review.id}>
                  <div className="service-review-heading">
                    <strong>{review.author || 'Clienta NailStudio'}</strong>
                    <span aria-label={`${review.rating} de 5 estrellas`}>
                      {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                    </span>
                  </div>
                  <p>{review.comment}</p>
                  <time dateTime={review.createdAt}>{formatReviewDate(review.createdAt)}</time>
                </Card>
              ))}
            </div>
          ) : (
            <p>Aún no hay reseñas para este servicio.</p>
          )}

          {!state.eligibility.isAuthenticated && (
            <p>
              <Link to="/account/login" state={{ from: location }}>
                Inicia sesión
              </Link>
              {' '}para saber si puedes dejar una reseña.
            </p>
          )}
          {state.eligibility.isAuthenticated && !state.eligibility.isEligible && (
            <p>
              {state.eligibility.hasReviewed
                ? 'Ya dejaste una reseña para este servicio.'
                : 'Podrás dejar una reseña cuando una reserva de este servicio esté finalizada.'}
            </p>
          )}
          {state.eligibility.isEligible && (
            <form className="service-review-form" onSubmit={submitReview}>
              <h3>Deja tu reseña</h3>
              {submitError && <Alert variant="danger">{submitError}</Alert>}
              <fieldset className="service-review-rating">
                <legend>Calificación</legend>
                {[1, 2, 3, 4, 5].map((value) => (
                  <label key={value}>
                    <input
                      checked={rating === value}
                      name={`review-rating-${serviceId}`}
                      onChange={() => setRating(value)}
                      type="radio"
                      value={value}
                    />
                    <span aria-hidden="true">★</span>
                    <span className="visually-hidden">{value} {value === 1 ? 'estrella' : 'estrellas'}</span>
                  </label>
                ))}
              </fieldset>
              <label className="form-label" htmlFor={`review-comment-${serviceId}`}>Comentario</label>
              <textarea
                className="form-control"
                id={`review-comment-${serviceId}`}
                maxLength={500}
                minLength={3}
                onChange={(event) => setComment(event.target.value)}
                required
                rows={4}
                value={comment}
              />
              <button className="btn btn-brand studio-button" disabled={isSubmitting} type="submit">
                {isSubmitting ? 'Enviando reseña...' : 'Publicar reseña'}
              </button>
            </form>
          )}
        </>
      )}
    </section>
  )
}
