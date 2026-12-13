function buildMercadoPagoCheckoutRequest({
  customer,
  appointment,
  items,
  subtotal,
  discount,
  total,
  returnUrls,
}) {
  return {
    method: 'POST',
    url: '/payments/mercadopago/checkout',
    data: {
      customer,
      appointment,
      items: items.map(({ id }) => ({ id })),
      subtotal,
      discount,
      total,
      currency: 'CLP',
      returnUrls,
    },
  }
}

function mapMercadoPagoCheckoutResponse(data) {
  if (typeof data?.checkoutUrl !== 'string' || typeof data?.reservationId !== 'string' || !data.reservationId.trim()) {
    throw new Error('El servidor no devolvió los datos de pago requeridos.')
  }

  let checkoutUrl
  try {
    checkoutUrl = new URL(data.checkoutUrl)
  } catch {
    throw new Error('El servidor devolvió una URL de pago de Mercado Pago no válida.')
  }
  const isMercadoPagoHost = ['mercadopago.cl', 'mercadopago.com']
    .some((domain) => checkoutUrl.hostname === domain || checkoutUrl.hostname.endsWith(`.${domain}`))

  if (checkoutUrl.protocol !== 'https:' || !isMercadoPagoHost) {
    throw new Error('El servidor devolvió una URL de pago de Mercado Pago no válida.')
  }

  return { checkoutUrl: checkoutUrl.href, reservationId: data.reservationId }
}

export const apiContracts = Object.freeze({
  payments: Object.freeze({
    createCheckout: Object.freeze({
      buildRequest: buildMercadoPagoCheckoutRequest,
      mapResponse: mapMercadoPagoCheckoutResponse,
    }),
  }),
  reservations: Object.freeze({
    getById: (id) => ({
      method: 'GET',
      url: `/reservations/${encodeURIComponent(id)}`,
    }),
  }),
  reviews: Object.freeze({
    getByServiceId: (serviceId) => ({
      method: 'GET',
      url: `/services/${encodeURIComponent(serviceId)}/reviews`,
    }),
    getReviewEligibility: (serviceId) => ({
      method: 'GET',
      url: `/services/${encodeURIComponent(serviceId)}/reviews/eligibility`,
    }),
    create: (review) => ({
      method: 'POST',
      url: `/services/${encodeURIComponent(review.serviceId)}/reviews`,
      data: { rating: review.rating, comment: review.comment },
    }),
  }),
  operations: Object.freeze({
    updateStatus: (id, status) => ({
      method: 'PATCH',
      url: `/reservations/${encodeURIComponent(id)}/status`,
      data: { status },
    }),
  }),
})
