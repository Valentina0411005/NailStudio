import {
  validateCheckout,
  validateLogin,
  validatePasswordRecovery,
  validateRegistration,
} from '../../src/utils/customerValidation.js'

describe('customer form validation', () => {
  const validContact = {
    firstName: 'Cliente',
    lastName: 'Ejemplo',
    email: 'cliente@example.com',
    phone: '+56 9 1234 5678',
  }

  it('requires valid registration contact details, matching passwords and accepted terms', () => {
    const errors = validateRegistration({
      ...validContact,
      phone: 'teléfono inválido',
      password: 'demostracion123',
      confirmPassword: 'demostracion321',
      acceptedTerms: false,
    })

    expect(Object.keys(errors)).toEqual(['phone', 'confirmPassword', 'acceptedTerms'])
  })

  it('accepts a valid registration without creating an account', () => {
    expect(validateRegistration({
      ...validContact,
      password: 'demostracion123',
      confirmPassword: 'demostracion123',
      acceptedTerms: true,
    })).toEqual({})
  })

  it('validates login and password recovery email fields', () => {
    expect(validateLogin({ email: 'not-an-email', password: '' })).toEqual({
      email: 'Ingresa un correo electrónico válido.',
      password: 'Ingresa tu contraseña.',
    })
    expect(validatePasswordRecovery({ email: '' })).toEqual({
      email: 'Ingresa tu correo electrónico.',
    })
  })

  it('rejects a checkout date before today and requires a time and payment preference', () => {
    const errors = validateCheckout({
      ...validContact,
      date: '2000-01-01',
      time: '',
      paymentMethod: '',
    })

    expect(Object.keys(errors)).toEqual(['date', 'time', 'paymentMethod'])
  })
})
