import { createRestServiceRepository } from '../../src/repositories/restServiceRepository.js'
import { createApiConfig } from '../../src/services/apiConfig.js'
import { apiContracts } from '../../src/services/apiContracts.js'
import { normalizeHttpError } from '../../src/services/httpClient.js'
import { createInMemoryPaymentRepository } from '../../src/repositories/inMemoryPaymentRepository.js'
import { selectRepository } from '../../src/services/repositoryProvider.js'

describe('REST integration preparation', () => {
  it('uses memory repositories by default and validates API configuration', () => {
    const memoryRepository = { getAll: async () => [] }

    expect(createApiConfig({}).dataSource).toBe('memory')
    expect(selectRepository({ moduleName: 'services', inMemoryRepository: memoryRepository }))
      .toBe(memoryRepository)
    expect(() => createApiConfig({ VITE_DATA_SOURCE: 'unknown' })).toThrowError(/memory|rest/)
    expect(() => createApiConfig({ VITE_DATA_SOURCE: 'rest' })).toThrowError(/VITE_API_BASE_URL/)
    expect(createApiConfig({
      VITE_DATA_SOURCE: 'rest',
      VITE_API_BASE_URL: 'https://api.example.test',
      VITE_API_WITH_CREDENTIALS: 'true',
      VITE_GOOGLE_CLIENT_ID: 'web-client-id.apps.googleusercontent.com',
    })).toEqual(jasmine.objectContaining({
      dataSource: 'rest',
      baseUrl: 'https://api.example.test',
      googleClientId: 'web-client-id.apps.googleusercontent.com',
      withCredentials: true,
    }))
  })

  it('switches an existing repository interface to REST without changing its callers', async () => {
    const memoryRepository = { getAll: async () => ['memory'] }
    const restRepository = selectRepository({
      moduleName: 'services',
      inMemoryRepository: memoryRepository,
      dataSource: 'rest',
      contracts: { services: { getAll: () => ({ method: 'GET', url: 'CONTRACT_TEST' }) } },
      client: { request: async () => ({ status: 200, data: ['rest'] }) },
    })

    expect(await restRepository.getAll()).toEqual(['rest'])
  })

  it('delegates HTTP method, request mapping, and JSON response to the agreed contract', async () => {
    const methodCases = [
      ['GET', 'getAll'],
      ['POST', 'create'],
      ['PUT', 'replace'],
      ['PATCH', 'update'],
      ['DELETE', 'delete'],
    ]

    for (const [method, operation] of methodCases) {
      const request = { method, url: 'CONTRACT_TEST' }
      const client = {
        request: jasmine.createSpy('request').and.resolveTo({ status: 200, data: { ok: true } }),
      }
      const repository = createRestServiceRepository({
        moduleName: 'services',
        operations: [operation],
        contracts: { services: { [operation]: jasmine.createSpy(operation).and.returnValue(request) } },
        client,
      })

      expect(await repository[operation]({ input: true })).toEqual({ ok: true })
      expect(client.request).toHaveBeenCalledWith(request)
    }
  })

  it('does not simulate an unconfigured endpoint and handles an empty HTTP response', async () => {
    const client = { request: jasmine.createSpy('request').and.resolveTo({ status: 204 }) }
    const repository = createRestServiceRepository({
      moduleName: 'availability',
      operations: ['getAvailability', 'update'],
      contracts: { availability: { update: () => ({ method: 'PATCH', url: 'CONTRACT_TEST' }) } },
      client,
    })

    await expectAsync(repository.getAvailability()).toBeRejectedWithError(/Contrato REST pendiente/)
    expect(client.request).not.toHaveBeenCalled()
    expect(await repository.update()).toBeNull()
  })

  it('does not send Google credentials until the authentication contract is agreed', async () => {
    const client = { request: jasmine.createSpy('request') }
    const repository = createRestServiceRepository({
      moduleName: 'authentication',
      operations: ['continueWithGoogle'],
      contracts: {},
      client,
    })

    await expectAsync(repository.continueWithGoogle({ credential: 'google-id-token' }))
      .toBeRejectedWithError(/authentication\.continueWithGoogle/)
    expect(client.request).not.toHaveBeenCalled()
  })

  it('allows an agreed response DTO to be mapped to the existing repository shape', async () => {
    const repository = createRestServiceRepository({
      moduleName: 'services',
      operations: ['getAll'],
      contracts: {
        services: {
          getAll: {
            buildRequest: () => ({ method: 'GET', url: 'CONTRACT_TEST' }),
            mapResponse: (response) => response.items,
          },
        },
      },
      client: {
        request: async () => ({ status: 200, data: { items: ['service'] } }),
      },
    })

    expect(await repository.getAll()).toEqual(['service'])
  })

  it('creates a Mercado Pago checkout for the selected services and validates its redirect URL', () => {
    const checkoutRequest = apiContracts.payments.createCheckout.buildRequest({
      customer: { email: 'cliente@example.com' },
      appointment: { date: '2026-12-20', time: '10:00' },
      items: [
        { id: 'manicure', name: 'Manicure', price: 18000, promotionId: 'promo-1' },
        { id: 'pedicure', name: 'Pedicure', price: 26000 },
      ],
    })

    expect(checkoutRequest).toEqual(jasmine.objectContaining({
      method: 'POST',
      url: '/reservations',
      data: jasmine.objectContaining({
        items: [{ id: 'manicure', promotionId: 'promo-1' }, { id: 'pedicure' }],
      }),
    }))
    expect(apiContracts.payments.createCheckout.mapResponse({
      init_point: 'https://www.mercadopago.cl/checkout/v1/redirect?pref_id=demo',
      reservationId: 123,
    })).toEqual({
      checkoutUrl: 'https://www.mercadopago.cl/checkout/v1/redirect?pref_id=demo',
      reservationId: '123',
    })
    expect(() => apiContracts.payments.createCheckout.mapResponse({
      checkoutUrl: 'https://example.com/fake-payment',
      id: 'NS-DEMO-0001',
    })).toThrowError(/URL de pago/)
    expect(() => apiContracts.payments.createCheckout.mapResponse({
      checkoutUrl: 'http://www.mercadopago.com/checkout',
      id: 'NS-DEMO-0001',
    })).toThrowError(/URL de pago/)
  })

  it('persists cart service identifiers through the backend cart contract', () => {
    expect(apiContracts.cart.replace([
      { id: 'manicure-tradicional', name: 'Manicure tradicional' },
    ])).toEqual(jasmine.objectContaining({
      method: 'PUT',
      url: '/cart',
      data: { items: [{ id: 'manicure-tradicional' }] },
    }))
    expect(apiContracts.cart.getAll().mapResponse([
      { id: 'manicure-tradicional', name: 'Manicure tradicional', price: 18000, durationMinutes: 45 },
    ])).toEqual([
      jasmine.objectContaining({
        id: 'manicure-tradicional',
        price: 18000,
        durationMinutes: 45,
      }),
    ])
  })

  it('does not simulate a real payment when the backend is not configured', async () => {
    const repository = createInMemoryPaymentRepository()

    await expectAsync(repository.createCheckout({ total: 16200 }))
      .toBeRejectedWithError('El pago online requiere conectar y configurar el backend.')
  })

  it('normalizes HTTP, timeout, and connection failures into user-facing errors', () => {
    const httpError = normalizeHttpError({
      message: 'Request failed',
      response: { status: 409, data: { detail: 'Reserva no disponible.' } },
    })
    const connectionError = normalizeHttpError({ message: 'Network Error', request: {}, code: 'ERR_NETWORK' })
    const timeoutError = normalizeHttpError({ message: 'timeout', code: 'ECONNABORTED' })

    expect(httpError.message).toBe('Reserva no disponible.')
    expect(httpError.status).toBe(409)
    expect(connectionError.message).toContain('No fue posible conectar')
    expect(timeoutError.message).toContain('tiempo de espera')
  })
})
