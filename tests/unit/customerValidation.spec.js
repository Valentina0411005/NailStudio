import {
  validateContactMessage,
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

  it('validates all required contact message fields and email format', () => {
    expect(validateContactMessage({
      name: '',
      email: 'not-an-email',
      subject: '',
      message: 'short',
    })).toEqual({
      name: 'Ingresa tu nombre.',
      email: 'Ingresa un correo electrónico válido.',
      subject: 'Ingresa un asunto.',
      message: 'El mensaje debe tener al menos 10 caracteres.',
    })
    expect(validateContactMessage({
      name: 'Cliente',
      email: 'cliente@example.com',
      subject: 'Consulta',
      message: 'Quiero conocer más detalles.',
    })).toEqual({})
    expect(validateContactMessage({
      name: 'Cliente',
      email: 'cliente@example.com',
      phone: 'teléfono inválido',
      subject: 'Consulta',
      message: 'Quiero conocer más detalles.',
    }, { requirePhone: true })).toEqual({
      phone: 'Ingresa un teléfono válido con 8 a 20 dígitos.',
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
