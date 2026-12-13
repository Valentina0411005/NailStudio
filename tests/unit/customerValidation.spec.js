import {
  validateContactMessage,
  validateCheckout,
  validateLogin,
  validatePasswordRecovery,
  validatePasswordReset,
  validateRegistration,
} from '../../src/utils/customerValidation.js'

describe('customer form validation', () => {
  const validContact = {
    firstName: 'Cliente',
    lastName: 'Ejemplo',
    email: 'cliente@gmail.com',
    phone: '+56 9 1234 5678',
  }

  it('requires valid registration contact details, matching passwords and accepted terms', () => {
    const errors = validateRegistration({
      ...validContact,
      phone: 'teléfono inválido',
      password: 'demo123',
      confirmPassword: 'demo321',
      address: 'Av. Vicuña 123',
      region: 'Región Metropolitana de Santiago',
      commune: 'La Florida',
      acceptedTerms: false,
    })

    expect(Object.keys(errors)).toEqual(['phone', 'confirmPassword', 'acceptedTerms'])
  })

  it('accepts a valid registration without creating an account', () => {
    expect(validateRegistration({
      ...validContact,
      password: 'demo123',
      confirmPassword: 'demo123',
      address: 'Av. Vicuña 123',
      region: 'Región Metropolitana de Santiago',
      commune: 'La Florida',
      acceptedTerms: true,
    })).toEqual({})
  })

  it('rejects registration data outside email, RUN, date, and local coverage rules', () => {
    const errors = validateRegistration({
      ...validContact,
      email: 'cliente@example.com',
      password: 'abc',
      confirmPassword: 'abc',
      run: '12345678-0',
      birthDate: '2999-01-01',
      address: 'Casa',
      region: 'Región Metropolitana de Santiago',
      commune: 'Providencia',
      acceptedTerms: true,
    })

    expect(Object.keys(errors)).toEqual([
      'email', 'password', 'run', 'birthDate', 'address', 'commune',
    ])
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

  it('validates reset password length and confirmation', () => {
    expect(validatePasswordReset({ password: 'abc', confirmPassword: 'different' })).toEqual({
      password: 'La contraseña debe tener entre 4 y 10 caracteres.',
      confirmPassword: 'Las contraseñas no coinciden.',
    })
    expect(validatePasswordReset({ password: 'newpass', confirmPassword: 'newpass' })).toEqual({})
  })

  it('validates all required contact message fields and email format', () => {
    expect(validateContactMessage({
      name: '',
      email: 'not-an-email',
      phone: '',
      subject: '',
      message: 'short',
    })).toEqual({
      name: 'Ingresa tu nombre.',
      email: 'Ingresa un correo electrónico válido de hasta 254 caracteres.',
      phone: 'Ingresa tu teléfono.',
      subject: 'Ingresa un asunto.',
      message: 'El mensaje debe tener entre 10 y 2000 caracteres.',
    })
    expect(validateContactMessage({
      name: 'Cliente',
      email: 'cliente@example.com',
      phone: '+56 9 1234 5678',
      subject: 'Consulta',
      message: 'Quiero conocer más detalles.',
    })).toEqual({})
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

  it('rejects an appointment time that has already passed today', () => {
    const now = new Date()
    const today = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, '0'),
      String(now.getDate()).padStart(2, '0'),
    ].join('-')

    expect(validateCheckout({
      ...validContact,
      date: today,
      time: '00:00',
      paymentMethod: 'demo',
    })).toEqual({ time: 'Selecciona un horario posterior a la hora actual.' })
  })
})
