import { apiConfig } from './apiConfig.js'
import { setAuthToken } from './authToken.js'

const api = '/api/v1'

function notifySessionChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('nailstudio:session-change'))
  }
}

function publicUser(data, response, saveSession = false) {
  const [firstName = '', ...lastName] = (data.nombreCompleto || '').trim().split(/\s+/)
  const roleHeader = response?.headers?.['x-auth-role']
  const role = ({ ADMIN: 'administrator', VENDEDOR: 'seller', CLIENTE: 'customer' })[roleHeader] || 'customer'
  const user = {
    id: String(data.id),
    firstName,
    lastName: lastName.join(' '),
    fullName: data.nombreCompleto,
    name: data.nombreCompleto,
    email: data.email,
    phone: data.numero || '',
    address: data.direccion || '',
    region: data.region || '',
    commune: data.comuna || '',
    run: data.run || '',
    birthDate: data.fechaNacimiento || '',
    role,
    status: 'Activo',
  }
  if (saveSession) {
    const header = response?.headers?.authorization || ''
    setAuthToken(header.replace(/^Bearer\s+/i, ''))
    notifySessionChange()
  }
  return user
}

function serviceImage(item) {
  if (!item?.image || !apiConfig.baseUrl) return item
  return { ...item, image: new URL(item.image, apiConfig.baseUrl).toString() }
}

function serviceList(items) {
  return Array.isArray(items) ? items.map(serviceImage) : items
}

function adminRole(role) {
  return ({ ADMIN: 'administrator', VENDEDOR: 'seller', CLIENTE: 'customer' })[role] || 'customer'
}

function adminUser(data) {
  return {
    ...data,
    id: String(data.id),
    role: adminRole(data.role),
  }
}

function adminUserList(data) {
  return Array.isArray(data) ? data.map(adminUser) : data
}

function operation(data) {
  return {
    id: data.id,
    customer: {
      name: `${data.customer.firstName} ${data.customer.lastName}`.trim(),
      email: data.customer.email,
      phone: data.customer.phone,
    },
    services: data.items.map((item) => ({
      id: item.id,
      name: item.name,
      price: item.price,
      durationMinutes: item.durationMinutes,
    })),
    date: data.appointment.date,
    time: data.appointment.time,
    status: data.status === 'Pendiente' ? 'Pendiente de confirmación' : data.status,
    paymentStatus: data.paymentStatus,
    total: data.total,
    createdAt: data.createdAt,
  }
}

function operations(data) {
  return Array.isArray(data) ? data.map(operation) : data
}

function backendUser(data) {
  return {
    ...data,
    role: ({ administrator: 'ADMIN', seller: 'VENDEDOR', customer: 'CLIENTE' })[data.role] || 'CLIENTE',
  }
}

export const apiContracts = Object.freeze({
  services: {
    getAll: { buildRequest: (options = {}) => ({ method: 'get', url: `${api}/services`, params: options }), mapResponse: serviceList },
    getById: { buildRequest: (id) => ({ method: 'get', url: `${api}/services/${encodeURIComponent(id)}` }), mapResponse: serviceImage },
    getByCategory: { buildRequest: (id) => ({ method: 'get', url: `${api}/services/category/${encodeURIComponent(id)}` }), mapResponse: serviceList },
    create: { buildRequest: (data) => ({ method: 'post', url: `${api}/services`, data }) },
    update: { buildRequest: (id, data) => ({ method: 'put', url: `${api}/services/${encodeURIComponent(id)}`, data }) },
    setStatus: { buildRequest: (id, isActive) => ({ method: 'put', url: `${api}/services/${encodeURIComponent(id)}/status`, data: { isActive } }) },
    delete: { buildRequest: (id) => ({ method: 'delete', url: `${api}/services/${encodeURIComponent(id)}` }), mapResponse: (data) => data === null },
    updateCategoryName: { buildRequest: (id, name) => ({ method: 'put', url: `${api}/categories/${encodeURIComponent(id)}/name`, data: { name } }) },
  },
  authentication: {
    register: {
      buildRequest: ({ firstName, lastName, email, phone, run, birthDate, address, region, commune, password }) => ({
        method: 'post',
        url: `${api}/clientes`,
        data: {
          nombreCompleto: `${firstName.trim()} ${lastName.trim()}`,
          email,
          numero: phone,
          run: run || null,
          fechaNacimiento: birthDate || null,
          direccion: address,
          region,
          comuna: commune,
          contrasena: password,
        },
      }),
      mapResponse: (data, response) => publicUser(data, response),
    },
    login: {
      buildRequest: ({ email, password }) => ({
        method: 'post',
        url: `${api}/clientes/login`,
        data: { email, contrasena: password },
      }),
      mapResponse: (data, response) => publicUser(data, response, true),
    },
    logout: {
      buildRequest: () => ({ method: 'post', url: `${api}/clientes/logout` }),
      mapResponse: () => {
        setAuthToken(null)
        notifySessionChange()
        return null
      },
    },
    getSession: {
      buildRequest: () => ({ method: 'get', url: `${api}/clientes/session` }),
      mapResponse: (data, response) => data ? publicUser(data, response) : null,
    },
    requestPasswordReset: {
      buildRequest: ({ email }) => ({
        method: 'post',
        url: `${api}/clientes/password-recovery`,
        data: { email: email.trim() },
      }),
    },
    resetPassword: {
      buildRequest: ({ token, password }) => ({
        method: 'post',
        url: `${api}/clientes/password-reset`,
        data: { token, password },
      }),
    },
  },
  cart: {
    get: { buildRequest: () => ({ method: 'get', url: `${api}/cart` }) },
    replace: {
      buildRequest: (items) => ({
        method: 'put',
        url: `${api}/cart`,
        data: { items: items.map((id) => ({ id: String(id) })) },
      }),
    },
    clear: { buildRequest: () => ({ method: 'delete', url: `${api}/cart` }), mapResponse: () => [] },
  },
  contact: {
    submit: {
      buildRequest: ({ name, email, phone, subject, message }) => ({
        method: 'post',
        url: '/api/contacto',
        data: { name, email, phone, subject, message },
      }),
    },
    getSubmissions: {
      buildRequest: () => ({ method: 'get', url: `${api}/contacto` }),
    },
  },
  categories: {
    getAll: { buildRequest: () => ({ method: 'get', url: `${api}/categories` }) },
    getById: { buildRequest: (id) => ({ method: 'get', url: `${api}/categories/${encodeURIComponent(id)}` }) },
    create: { buildRequest: (data) => ({ method: 'post', url: `${api}/categories`, data }) },
    update: { buildRequest: (id, data) => ({ method: 'put', url: `${api}/categories/${encodeURIComponent(id)}`, data }) },
    delete: {
      buildRequest: (id) => ({ method: 'delete', url: `${api}/categories/${encodeURIComponent(id)}` }),
      mapResponse: (data) => ({ deleted: data === null, reason: null }),
    },
  },
  promotions: {
    getAll: { buildRequest: (options = {}) => ({ method: 'get', url: `${api}/promotions`, params: options }), mapResponse: serviceList },
    getById: { buildRequest: (id, options = {}) => ({ method: 'get', url: `${api}/promotions/${encodeURIComponent(id)}`, params: options }), mapResponse: serviceImage },
    create: { buildRequest: (data) => ({ method: 'post', url: `${api}/promotions`, data }) },
    update: { buildRequest: (id, data) => ({ method: 'put', url: `${api}/promotions/${encodeURIComponent(id)}`, data }) },
    setStatus: { buildRequest: (id, isActive) => ({ method: 'put', url: `${api}/promotions/${encodeURIComponent(id)}/status`, data: { isActive } }) },
    delete: { buildRequest: (id) => ({ method: 'delete', url: `${api}/promotions/${encodeURIComponent(id)}` }), mapResponse: (data) => data === null },
  },
  reservations: {
    getAvailability: {
      buildRequest: ({ date, serviceIds }) => ({
        method: 'get',
        url: `${api}/reservations/availability`,
        params: { date, serviceIds: serviceIds.join(',') },
      }),
    },
    createDemo: {
      buildRequest: ({ customer, appointment, items, promotionId, promotionServiceId }) => ({
        method: 'post',
        url: `${api}/reservations`,
        data: {
          customer,
          appointment,
          items: items.map(({ id }) => ({
            id: String(id),
            ...(promotionId && String(id) === String(promotionServiceId) ? { promotionId } : {}),
          })),
        },
      }),
    },
    getById: { buildRequest: (id) => ({ method: 'get', url: `${api}/reservations/${encodeURIComponent(id)}` }) },
    getAll: { buildRequest: () => ({ method: 'get', url: `${api}/reservations` }) },
    getByCustomerEmail: { buildRequest: () => ({ method: 'get', url: `${api}/reservations/mine` }) },
    updateStatus: { buildRequest: (id, status) => ({ method: 'put', url: `${api}/reservations/${encodeURIComponent(id)}/status`, data: { status } }) },
  },
  users: {
    getAll: { buildRequest: () => ({ method: 'get', url: `${api}/admin/users` }), mapResponse: adminUserList },
    getById: { buildRequest: (id) => ({ method: 'get', url: `${api}/admin/users/${encodeURIComponent(id)}` }), mapResponse: adminUser },
    create: {
      buildRequest: (data) => ({ method: 'post', url: `${api}/admin/users`, data: backendUser(data) }),
      mapResponse: adminUser,
    },
    update: {
      buildRequest: (id, data) => ({ method: 'put', url: `${api}/admin/users/${encodeURIComponent(id)}`, data: backendUser(data) }),
      mapResponse: adminUser,
    },
    setStatus: {
      buildRequest: (id, isActive) => ({
        method: 'put',
        url: `${api}/admin/users/${encodeURIComponent(id)}/status`,
        data: { isActive },
      }),
      mapResponse: adminUser,
    },
    delete: {
      buildRequest: (id) => ({ method: 'delete', url: `${api}/admin/users/${encodeURIComponent(id)}` }),
      mapResponse: (data) => data === null,
    },
  },
  operations: {
    getAll: { buildRequest: () => ({ method: 'get', url: `${api}/reservations` }), mapResponse: operations },
    getById: {
      buildRequest: (id) => ({ method: 'get', url: `${api}/reservations/${encodeURIComponent(id)}` }),
      mapResponse: operation,
    },
    updateStatus: {
      buildRequest: (id, status) => ({
        method: 'put',
        url: `${api}/reservations/${encodeURIComponent(id)}/status`,
        data: { status },
      }),
      mapResponse: operation,
    },
  },
})
