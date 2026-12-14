import { mockPromotions } from '../data/mockPromotions.js'
import { mockServices } from '../data/mockServices.js'
import { apiConfig } from './apiConfig.js'

const serviceImages = new Map(mockServices.map((service) => [service.id, service.image]))
const promotionImages = new Map(mockPromotions.map((promotion) => [promotion.id, promotion.image]))
const backendRoles = Object.freeze({
  ADMIN: 'administrator',
  VENDEDOR: 'seller',
  CLIENTE: 'customer',
})

function resolveApiImage(image) {
  if (typeof image !== 'string' || !image.trim()) return ''
  try {
    return new URL(image, apiConfig.baseUrl).href
  } catch {
    throw new Error('El backend devolvió una ruta de imagen no válida.')
  }
}

function mapService(service) {
  return {
    ...service,
    image: resolveApiImage(service.image),
    displayImage: serviceImages.get(service.id) || resolveApiImage(service.image),
    stock: null,
  }
}

function mapServices(data) {
  if (!Array.isArray(data)) {
    throw new Error('El backend devolvió un catálogo de servicios no válido.')
  }
  return data.map(mapService)
}

function mapServiceById(data, response, id) {
  return mapServices(data).find((service) => service.id === id) || null
}

function mapPromotion(promotion) {
  return {
    ...promotion,
    image: resolveApiImage(promotion.image),
    displayImage: promotionImages.get(promotion.id) || resolveApiImage(promotion.image),
    serviceDiscounts: promotion.serviceDiscounts || {},
    discountPercent: promotion.discountPercent
      ?? Math.round((1 - promotion.promotionalPrice / promotion.originalPrice) * 100),
  }
}

function mapPromotions(data) {
  if (!Array.isArray(data)) {
    throw new Error('El backend devolvió una lista de promociones no válida.')
  }
  return data.map(mapPromotion)
}

function mapCustomer(customer, response) {
  if (!customer) return null
  const fullName = customer.nombreCompleto || customer.fullName || ''
  const [firstName = '', ...lastNameParts] = fullName.trim().split(/\s+/)
  const roleHeader = response?.headers?.['x-auth-role']
  const role = backendRoles[String(roleHeader || customer.rol || '').toUpperCase()] || 'customer'
  return {
    id: String(customer.id),
    firstName,
    lastName: lastNameParts.join(' '),
    fullName,
    email: customer.email || '',
    phone: customer.numero || customer.phone || '',
    role,
    address: customer.direccion || '',
    commune: customer.comuna || '',
    region: customer.region || '',
  }
}

function mapReservation(reservation) {
  if (!reservation) return null
  return {
    ...reservation,
    paymentMethod: reservation.paymentMethod || 'mercadopago',
  }
}

function mapReservations(data) {
  if (!Array.isArray(data)) {
    throw new Error('El backend devolvió una lista de reservas no válida.')
  }
  return data.map(mapReservation)
}

function mapCartItems(data) {
  if (!Array.isArray(data)) {
    throw new Error('El backend devolvió un carrito no válido.')
  }
  return data.map((item) => {
    if (!item?.id || !item.name || !Number.isFinite(Number(item.price))) {
      throw new Error('El backend devolvió un servicio de carrito no válido.')
    }
    return {
      id: String(item.id),
      name: item.name,
      price: Number(item.price),
      durationMinutes: Number(item.durationMinutes) || 0,
      features: [],
      stock: null,
    }
  })
}

function mapAdminOperation(reservation) {
  const customer = reservation.customer || {}
  return {
    id: reservation.id,
    customer: {
      name: `${customer.firstName || ''} ${customer.lastName || ''}`.trim(),
      email: customer.email || '',
      phone: customer.phone || '',
    },
    services: reservation.items || [],
    date: reservation.appointment?.date || '',
    time: reservation.appointment?.time || '',
    status: reservation.status,
    paymentStatus: reservation.paymentStatus,
    total: reservation.total,
    createdAt: reservation.createdAt,
    isCustomerReservation: true,
  }
}

function mapAdminUser(user) {
  return {
    ...user,
    id: String(user.id),
    role: backendRoles[String(user.role || '').toUpperCase()] || 'customer',
  }
}

function mapAdminUsers(data) {
  if (!Array.isArray(data)) {
    throw new Error('El backend devolvió una lista de usuarios no válida.')
  }
  return data.map(mapAdminUser)
}

function serviceRequest(service) {
  return {
    name: service.name,
    description: service.description,
    fullDescription: service.fullDescription,
    durationMinutes: service.durationMinutes,
    price: service.price,
    image: service.image,
    categoryId: service.categoryId,
    features: service.features,
    status: service.status,
  }
}

function customerRegistrationRequest(customer) {
  return {
    nombreCompleto: `${customer.firstName.trim()} ${customer.lastName.trim()}`,
    email: customer.email.trim(),
    contrasena: customer.password,
    numero: customer.phone.trim(),
    run: customer.run?.trim() || null,
    fechaNacimiento: customer.birthDate || null,
    direccion: customer.address.trim(),
    region: customer.region,
    comuna: customer.commune,
  }
}

function mapMercadoPagoCheckoutResponse(data) {
  const rawReservationId = data?.id ?? data?.reservationId
  const reservationId = typeof rawReservationId === 'string'
    ? rawReservationId.trim()
    : Number.isSafeInteger(rawReservationId) ? String(rawReservationId) : ''
  const rawCheckoutUrl = data?.checkoutUrl || data?.init_point || data?.initPoint
  if (typeof rawCheckoutUrl !== 'string' || !reservationId) {
    throw new Error('El servidor no devolvió los datos de pago requeridos.')
  }

  let checkoutUrl
  try {
    checkoutUrl = new URL(rawCheckoutUrl)
  } catch {
    throw new Error('El servidor devolvió una URL de pago de Mercado Pago no válida.')
  }
  const mercadoPagoDomains = [
    'mercadopago.cl',
    'mercadopago.com',
    'mercadopago.com.ar',
    'mercadopago.com.br',
    'mercadopago.com.mx',
    'mercadopago.com.co',
    'mercadopago.com.pe',
    'mercadopago.com.uy',
    'mercadopago.com.ve',
  ]
  const isMercadoPagoHost = mercadoPagoDomains.some(
    (domain) => checkoutUrl.hostname === domain || checkoutUrl.hostname.endsWith(`.${domain}`),
  )
  if (checkoutUrl.protocol !== 'https:' || !isMercadoPagoHost) {
    throw new Error('El servidor devolvió una URL de pago de Mercado Pago no válida.')
  }

  return { checkoutUrl: checkoutUrl.href, reservationId }
}

function mapUnsupportedReviewEndpoint() {
  throw new Error('El backend todavía no implementa el almacenamiento de reseñas.')
}

export const apiContracts = Object.freeze({
  services: Object.freeze({
    getAll: (options = {}) => ({
      method: 'GET',
      url: '/services',
      params: { includeInactive: Boolean(options.includeInactive) },
      mapResponse: mapServices,
    }),
    getById: (id) => ({
      method: 'GET',
      url: '/services',
      params: { includeInactive: true },
      mapResponse: (data, response) => mapServiceById(data, response, id),
    }),
    getByCategory: (categoryId, options = {}) => ({
      method: 'GET',
      url: `/services/category/${encodeURIComponent(categoryId)}`,
      params: { includeInactive: Boolean(options.includeInactive) },
      mapResponse: mapServices,
    }),
    create: (service) => ({
      method: 'POST',
      url: '/services',
      data: serviceRequest(service),
    }),
    update: (id, service) => ({
      method: 'PUT',
      url: `/services/${encodeURIComponent(id)}`,
      data: serviceRequest(service),
    }),
    setStatus: (id, isActive) => ({
      method: 'PUT',
      url: `/services/${encodeURIComponent(id)}/status`,
      data: { isActive },
    }),
    reserveStock: () => {
      throw new Error('Este backend controla la disponibilidad por horario, no por cupos de inventario.')
    },
    delete: (id) => ({
      method: 'DELETE',
      url: `/services/${encodeURIComponent(id)}`,
      mapResponse: () => true,
    }),
    updateCategoryName: (categoryId, name) => ({
      method: 'PUT',
      url: `/categories/${encodeURIComponent(categoryId)}/name`,
      data: { name },
      mapResponse: () => undefined,
    }),
  }),
  categories: Object.freeze({
    getAll: () => ({ method: 'GET', url: '/categories' }),
    getById: (id) => ({ method: 'GET', url: `/categories/${encodeURIComponent(id)}` }),
    create: (category) => ({
      method: 'POST',
      url: '/categories',
      data: { name: category.name, description: category.description },
    }),
    update: (id, category) => ({
      method: 'PUT',
      url: `/categories/${encodeURIComponent(id)}`,
      data: { name: category.name, description: category.description },
    }),
    delete: (id) => ({
      method: 'DELETE',
      url: `/categories/${encodeURIComponent(id)}`,
      mapResponse: () => ({ deleted: true, reason: null }),
    }),
  }),
  authentication: Object.freeze({
    register: (customer) => ({
      method: 'POST',
      url: '/clientes',
      data: customerRegistrationRequest(customer),
      mapResponse: mapCustomer,
    }),
    login: ({ email, password }) => ({
      method: 'POST',
      url: '/clientes/login',
      data: { email: email.trim(), contrasena: password },
      mapResponse: mapCustomer,
    }),
    logout: () => ({ method: 'POST', url: '/clientes/logout' }),
    getSession: () => ({
      method: 'GET',
      url: '/clientes/session',
      mapResponse: mapCustomer,
    }),
    continueWithGoogle: () => {
      throw new Error('El backend todavía no ofrece autenticación con Google.')
    },
    requestPasswordRecovery: (email) => ({
      method: 'POST',
      url: '/clientes/password-recovery',
      data: { email },
    }),
    resetPassword: ({ token, password }) => ({
      method: 'POST',
      url: '/clientes/password-reset',
      data: { token, password },
    }),
  }),
  customerProfile: Object.freeze({
    getDemoProfile: () => ({
      method: 'GET',
      url: '/clientes/session',
      mapResponse: mapCustomer,
    }),
  }),
  reservations: Object.freeze({
    createDemo: () => {
      throw new Error('En el backend las reservas se crean al iniciar el pago con Mercado Pago.')
    },
    getById: (id) => ({
      method: 'GET',
      url: `/reservations/${encodeURIComponent(id)}`,
      mapResponse: mapReservation,
    }),
    getAll: () => ({
      method: 'GET',
      url: '/reservations',
      mapResponse: mapReservations,
    }),
    getByCustomerEmail: () => ({
      method: 'GET',
      url: '/reservations/mine',
      mapResponse: mapReservations,
    }),
    getAvailability: ({ date, serviceIds }) => ({
      method: 'GET',
      url: '/reservations/availability',
      params: { date, serviceIds: serviceIds.join(',') },
    }),
    updateStatus: (id, status) => ({
      method: 'PUT',
      url: `/reservations/${encodeURIComponent(id)}/status`,
      data: { status },
      mapResponse: mapReservation,
    }),
  }),
  payments: Object.freeze({
    createCheckout: Object.freeze({
      buildRequest: ({ customer, appointment, items }) => ({
        method: 'POST',
        url: '/reservations',
        data: {
          customer,
          appointment,
          items: items.map(({ id, promotionId }) => ({
            id,
            ...(promotionId ? { promotionId } : {}),
          })),
        },
      }),
      mapResponse: mapMercadoPagoCheckoutResponse,
    }),
    getPaymentStatus: (reservationId) => ({
      method: 'GET',
      url: `/reservations/${encodeURIComponent(reservationId)}`,
      mapResponse: (reservation) => reservation.paymentStatus,
    }),
  }),
  cart: Object.freeze({
    getAll: () => ({
      method: 'GET',
      url: '/cart',
      mapResponse: mapCartItems,
    }),
    replace: (items) => ({
      method: 'PUT',
      url: '/cart',
      data: { items: items.map(({ id }) => ({ id })) },
      mapResponse: mapCartItems,
    }),
    clear: () => ({
      method: 'DELETE',
      url: '/cart',
      mapResponse: () => [],
    }),
  }),
  promotions: Object.freeze({
    getAll: (options = {}) => ({
      method: 'GET',
      url: '/promotions',
      params: { includeInactive: Boolean(options.includeInactive) },
      mapResponse: mapPromotions,
    }),
    getById: (id, options = {}) => ({
      method: 'GET',
      url: `/promotions/${encodeURIComponent(id)}`,
      params: { includeInactive: Boolean(options.includeInactive) },
      mapResponse: mapPromotion,
    }),
    create: (promotion) => ({
      method: 'POST',
      url: '/promotions',
      data: promotion,
      mapResponse: mapPromotion,
    }),
    update: (id, promotion) => ({
      method: 'PUT',
      url: `/promotions/${encodeURIComponent(id)}`,
      data: promotion,
      mapResponse: mapPromotion,
    }),
    setStatus: (id, isActive) => ({
      method: 'PUT',
      url: `/promotions/${encodeURIComponent(id)}/status`,
      data: { isActive },
      mapResponse: mapPromotion,
    }),
    delete: (id) => ({
      method: 'DELETE',
      url: `/promotions/${encodeURIComponent(id)}`,
      mapResponse: () => true,
    }),
  }),
  contact: Object.freeze({
    submit: (message) => ({
      method: 'POST',
      url: '/contacto',
      data: message,
    }),
    getSubmissions: () => ({ method: 'GET', url: '/contacto' }),
  }),
  users: Object.freeze({
    getAll: () => ({
      method: 'GET',
      url: '/admin/users',
      mapResponse: mapAdminUsers,
    }),
    getById: (id) => ({
      method: 'GET',
      url: `/admin/users/${encodeURIComponent(id)}`,
      mapResponse: mapAdminUser,
    }),
    create: (user) => ({
      method: 'POST',
      url: '/admin/users',
      data: user,
      mapResponse: mapAdminUser,
    }),
    update: (id, user) => ({
      method: 'PUT',
      url: `/admin/users/${encodeURIComponent(id)}`,
      data: user,
      mapResponse: mapAdminUser,
    }),
    setStatus: (id, isActive) => ({
      method: 'PUT',
      url: `/admin/users/${encodeURIComponent(id)}/status`,
      data: { isActive },
      mapResponse: mapAdminUser,
    }),
    delete: (id) => ({
      method: 'DELETE',
      url: `/admin/users/${encodeURIComponent(id)}`,
      mapResponse: () => true,
    }),
  }),
  operations: Object.freeze({
    getAll: () => ({
      method: 'GET',
      url: '/reservations',
      mapResponse: (data) => mapReservations(data).map(mapAdminOperation),
    }),
    getById: (id) => ({
      method: 'GET',
      url: `/reservations/${encodeURIComponent(id)}`,
      mapResponse: (data) => mapAdminOperation(mapReservation(data)),
    }),
    updateStatus: (id, status) => ({
      method: 'PUT',
      url: `/reservations/${encodeURIComponent(id)}/status`,
      data: { status },
      mapResponse: (data) => mapAdminOperation(mapReservation(data)),
    }),
  }),
  reviews: Object.freeze({
    getByServiceId: mapUnsupportedReviewEndpoint,
    getReviewEligibility: mapUnsupportedReviewEndpoint,
    create: mapUnsupportedReviewEndpoint,
  }),
})
