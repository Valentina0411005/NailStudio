import { createInMemoryAuthRepository } from '../../src/repositories/inMemoryAuthRepository.js'

describe('createInMemoryAuthRepository', () => {
  const registration = {
    firstName: 'Cliente',
    lastName: 'Prueba',
    email: ' CLIENTE@example.com ',
    phone: '+56 9 1234 5678',
    password: 'demo-password',
  }

  it('registers an account without exposing its password and supports login/logout', async () => {
    const repository = createInMemoryAuthRepository()
    const account = await repository.register(registration)

    expect(account.email).toBe('cliente@example.com')
    expect(account.password).toBeUndefined()
    expect(await repository.getSession()).toBeNull()
    expect(await repository.login({ email: 'cliente@example.com', password: 'demo-password' }))
      .toEqual(jasmine.objectContaining({ email: 'cliente@example.com', role: 'customer' }))
    expect((await repository.getSession()).password).toBeUndefined()

    await repository.logout()
    expect(await repository.getSession()).toBeNull()
  })

  it('rejects duplicate accounts and incorrect credentials', async () => {
    const repository = createInMemoryAuthRepository()
    await repository.register(registration)

    await expectAsync(repository.register(registration))
      .toBeRejectedWithError(/Ya existe una cuenta con ese correo/)
    await expectAsync(repository.login({ email: registration.email, password: 'wrong-password' }))
      .toBeRejectedWithError(/Correo o contraseña incorrectos/)
  })

  it('does not create a Google session before backend authentication is configured', async () => {
    const repository = createInMemoryAuthRepository()

    await expectAsync(repository.continueWithGoogle({ credential: 'google-id-token' }))
      .toBeRejectedWithError(/requiere el contrato del backend/)
    expect(await repository.getSession()).toBeNull()
  })

  it('keeps accounts only inside the repository instance', async () => {
    const firstRun = createInMemoryAuthRepository()
    const nextRun = createInMemoryAuthRepository()
    await firstRun.register(registration)

    await expectAsync(nextRun.login({ email: registration.email, password: registration.password }))
      .toBeRejectedWithError(/Correo o contraseña incorrectos/)
  })
})
