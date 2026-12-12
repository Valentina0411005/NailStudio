import { createRestServiceRepository } from '../../src/repositories/restServiceRepository.js'
import { createApiConfig } from '../../src/services/apiConfig.js'
import { apiContracts } from '../../src/services/apiContracts.js'
import { getAuthToken } from '../../src/services/authToken.js'
import { normalizeHttpError } from '../../src/services/httpClient.js'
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

  it('uses memory for REST modules not explicitly selected', () => {
    const memoryRepository = { getAll: async () => ['memory'] }
    expect(selectRepository({
      moduleName: 'authentication',
      inMemoryRepository: memoryRepository,
      dataSource: 'rest',
      restModules: ['services', 'reservations'],
    })).toBe(memoryRepository)
  })

  it('maps login credentials and stores the backend-issued role and JWT in memory', async () => {
    const contract = apiContracts.authentication.login
    expect(contract.buildRequest({ email: 'admin@example.com', password: 'secret' })).toEqual({
      method: 'post',
      url: '/api/v1/clientes/login',
      data: { email: 'admin@example.com', contrasena: 'secret' },
    })
    const user = contract.mapResponse({
      id: 12,
      nombreCompleto: 'Admin NailStudio',
      email: 'admin@example.com',
      numero: '123456789',
    }, { headers: { authorization: 'Bearer backend-token', 'x-auth-role': 'ADMIN' } })

    expect(user).toEqual(jasmine.objectContaining({
      id: '12',
      fullName: 'Admin NailStudio',
      role: 'administrator',
    }))
    expect(getAuthToken()).toBe('backend-token')
    await apiContracts.authentication.logout.mapResponse()
    expect(getAuthToken()).toBeNull()
  })

  it('maps registration and contact data to the validated backend contracts', () => {
    expect(apiContracts.authentication.register.buildRequest({
      firstName: 'Ana',
      lastName: 'Pérez',
      email: 'ana@gmail.com',
      phone: '+56 9 1234 5678',
      run: '12345678-5',
      birthDate: '2000-01-01',
      address: 'Av. Vicuña 123',
      region: 'Región Metropolitana de Santiago',
      commune: 'La Florida',
      password: 'pass1234',
    })).toEqual({
      method: 'post',
      url: '/api/v1/clientes',
      data: {
        nombreCompleto: 'Ana Pérez',
        email: 'ana@gmail.com',
        numero: '+56 9 1234 5678',
        run: '12345678-5',
        fechaNacimiento: '2000-01-01',
        direccion: 'Av. Vicuña 123',
        region: 'Región Metropolitana de Santiago',
        comuna: 'La Florida',
        contrasena: 'pass1234',
      },
    })
    expect(apiContracts.contact.submit.buildRequest({
      name: 'Ana',
      email: 'ana@example.com',
      phone: '+56 9 1234 5678',
      subject: 'Consulta',
      message: 'Mensaje de contacto',
    })).toEqual({
      method: 'post',
      url: '/api/contacto',
      data: {
        name: 'Ana',
        email: 'ana@example.com',
        phone: '+56 9 1234 5678',
        subject: 'Consulta',
        message: 'Mensaje de contacto',
      },
    })
  })

  it('maps account-cart operations to the authenticated REST API', async () => {
    expect(apiContracts.cart.get.buildRequest()).toEqual({
      method: 'get',
      url: '/api/v1/cart',
    })
    expect(apiContracts.cart.replace.buildRequest(['manicure', 12])).toEqual({
      method: 'put',
      url: '/api/v1/cart',
      data: { items: [{ id: 'manicure' }, { id: '12' }] },
    })
    expect(apiContracts.cart.clear.buildRequest()).toEqual({
      method: 'delete',
      url: '/api/v1/cart',
    })
    expect(createApiConfig({ VITE_DATA_SOURCE: 'rest', VITE_API_BASE_URL: 'https://api.example.test' })
      .withCredentials).toBeTrue()
  })

  it('queries appointment availability for the selected date and services', () => {
    expect(apiContracts.reservations.getAvailability.buildRequest({
      date: '2026-12-20',
      serviceIds: ['manicure-tradicional', 'pedicure-spa'],
    })).toEqual({
      method: 'get',
      url: '/api/v1/reservations/availability',
      params: { date: '2026-12-20', serviceIds: 'manicure-tradicional,pedicure-spa' },
    })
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
