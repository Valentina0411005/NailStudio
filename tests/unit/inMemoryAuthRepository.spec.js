import { createInMemoryAuthRepository } from '../../src/repositories/inMemoryAuthRepository.js'

describe('createInMemoryAuthRepository', () => {
  const registration = {
    firstName: 'Cliente',
    lastName: 'Prueba',
    email: ' CLIENTE@gmail.com ',
    phone: '+56 9 1234 5678',
    password: 'demo-password',
  }

  it('registers an account without exposing its password and supports login/logout', async () => {
    const repository = createInMemoryAuthRepository()
    const sessionChange = jasmine.createSpy('sessionChange')
    window.addEventListener('nailstudio:session-change', sessionChange)
    const account = await repository.register(registration)

    expect(account.email).toBe('cliente@gmail.com')
    expect(account.password).toBeUndefined()
    expect(await repository.getSession()).toBeNull()
    expect(await repository.login({ email: 'cliente@gmail.com', password: 'demo-password' }))
      .toEqual(jasmine.objectContaining({ email: 'cliente@gmail.com', role: 'customer' }))
    expect(sessionChange).toHaveBeenCalledTimes(1)
    expect((await repository.getSession()).password).toBeUndefined()

    await repository.logout()
    expect(sessionChange).toHaveBeenCalledTimes(2)
    expect(await repository.getSession()).toBeNull()
    window.removeEventListener('nailstudio:session-change', sessionChange)
  })

  it('rejects duplicate accounts and incorrect credentials', async () => {
    const repository = createInMemoryAuthRepository()
    await repository.register(registration)

    await expectAsync(repository.register(registration))
      .toBeRejectedWithError(/Ya existe una cuenta con ese correo/)
    await expectAsync(repository.login({ email: registration.email, password: 'wrong-password' }))
      .toBeRejectedWithError(/Correo o contraseña incorrectos/)
  })

  it('keeps accounts only inside the repository instance', async () => {
    const firstRun = createInMemoryAuthRepository()
    const nextRun = createInMemoryAuthRepository()
    await firstRun.register(registration)

    await expectAsync(nextRun.login({ email: registration.email, password: registration.password }))
      .toBeRejectedWithError(/Correo o contraseña incorrectos/)
  })
})
