const emailPattern = /^[A-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Z0-9!#$%&'*+/=?^_`{|}~-]+)*@[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?)+$/i
const phonePattern = /^[+()\d.\s-]+$/
const registrationPhonePattern = /^[+()\d\s-]+$/
const runPattern = /^[0-9]{7,8}-[0-9Kk]$/
const registrationDomains = new Set(['duoc.cl', 'profesor.duoc.cl', 'gmail.com'])
const nearbyCommunes = new Set([
  'La Florida',
  'Macul',
  'Peñalolén',
  'San Joaquín',
  'La Granja',
  'Puente Alto',
  'San José de Maipo',
])

function isValidRun(value) {
  if (!runPattern.test(value)) return false

  const [digits, checkDigit] = value.toUpperCase().split('-')
  let multiplier = 2
  let sum = 0
  for (let index = digits.length - 1; index >= 0; index -= 1) {
    sum += Number(digits[index]) * multiplier
    multiplier = multiplier === 7 ? 2 : multiplier + 1
  }
  const result = 11 - (sum % 11)
  const expected = result === 11 ? '0' : result === 10 ? 'K' : String(result)
  return checkDigit === expected
}

export function validateContactMessage(values) {
  const errors = {}
  if (!values.name?.trim()) {
    errors.name = 'Ingresa tu nombre.'
  } else if (values.name.trim().length < 2 || values.name.trim().length > 150) {
    errors.name = 'El nombre debe tener entre 2 y 150 caracteres.'
  }
  if (!values.email?.trim()) {
    errors.email = 'Ingresa tu correo electrónico.'
  } else if (values.email.trim().length > 254 || !emailPattern.test(values.email.trim())) {
    errors.email = 'Ingresa un correo electrónico válido de hasta 254 caracteres.'
  }
  const phone = values.phone?.trim() || ''
  if (!phone) {
    errors.phone = 'Ingresa tu teléfono.'
  } else if (phone.length < 8 || phone.length > 20 || !registrationPhonePattern.test(phone)) {
    errors.phone = 'El teléfono debe tener entre 8 y 20 caracteres válidos.'
  }
  if (!values.subject?.trim()) {
    errors.subject = 'Ingresa un asunto.'
  } else if (values.subject.trim().length > 100) {
    errors.subject = 'El asunto no puede superar 100 caracteres.'
  }
  if (!values.message?.trim()) {
    errors.message = 'Escribe tu mensaje.'
  } else if (values.message.trim().length < 10 || values.message.trim().length > 2000) {
    errors.message = 'El mensaje debe tener entre 10 y 2000 caracteres.'
  }
  return errors
}

function validateContact(values) {
  const errors = {}
  const digits = values.phone?.replace(/\D/g, '') || ''

  if (!values.firstName?.trim()) errors.firstName = 'Ingresa tu nombre.'
  if (!values.lastName?.trim()) errors.lastName = 'Ingresa tu apellido.'
  if (!values.email?.trim()) {
    errors.email = 'Ingresa tu correo electrónico.'
  } else if (values.email.trim().length > 254 || !emailPattern.test(values.email.trim())) {
    errors.email = 'Ingresa un correo electrónico válido de hasta 254 caracteres.'
  }
  if (!values.phone?.trim()) {
    errors.phone = 'Ingresa tu teléfono.'
  } else if (!phonePattern.test(values.phone) || digits.length < 8 || digits.length > 15) {
    errors.phone = 'Ingresa un teléfono válido con 8 a 15 dígitos.'
  }

  return errors
}

export function validateRegistration(values) {
  const errors = {}
  const fullName = `${values.firstName?.trim() || ''} ${values.lastName?.trim() || ''}`.trim()
  if (!values.firstName?.trim() || !values.lastName?.trim()) {
    if (!values.firstName?.trim()) errors.firstName = 'Ingresa tu nombre.'
    if (!values.lastName?.trim()) errors.lastName = 'Ingresa tu apellido.'
  } else if (fullName.length < 2 || fullName.length > 150) {
    errors.lastName = 'El nombre completo debe tener entre 2 y 150 caracteres.'
  }
  if (!values.email?.trim()) {
    errors.email = 'Ingresa tu correo electrónico.'
  } else if (values.email.trim().length > 254 || !emailPattern.test(values.email.trim())) {
    errors.email = 'Ingresa un correo electrónico válido de hasta 254 caracteres.'
  } else if (!registrationDomains.has(values.email.trim().split('@').at(-1).toLowerCase())) {
    errors.email = 'Usa un correo @duoc.cl, @profesor.duoc.cl o @gmail.com.'
  }
  const phone = values.phone?.trim() || ''
  if (!phone) {
    errors.phone = 'Ingresa tu teléfono.'
  } else if (phone.length < 8 || phone.length > 20 || !registrationPhonePattern.test(phone)) {
    errors.phone = 'El teléfono debe tener entre 8 y 20 caracteres válidos.'
  }
  if (!values.password?.trim()) {
    errors.password = 'Ingresa una contraseña.'
  } else if (values.password.length < 4 || values.password.length > 10) {
    errors.password = 'La contraseña debe tener entre 4 y 10 caracteres.'
  }
  if (!values.confirmPassword?.trim()) {
    errors.confirmPassword = 'Confirma tu contraseña.'
  } else if (values.password !== values.confirmPassword) {
    errors.confirmPassword = 'Las contraseñas no coinciden.'
  }
  if (values.run?.trim() && !isValidRun(values.run.trim())) {
    errors.run = 'Ingresa un RUN válido (por ejemplo, 12345678-5).'
  }
  if (values.birthDate) {
    const today = new Date()
    const todayValue = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0'),
    ].join('-')
    const oldestAllowed = new Date()
    oldestAllowed.setFullYear(oldestAllowed.getFullYear() - 120)
    const oldestValue = [
      oldestAllowed.getFullYear(),
      String(oldestAllowed.getMonth() + 1).padStart(2, '0'),
      String(oldestAllowed.getDate()).padStart(2, '0'),
    ].join('-')
    if (values.birthDate > todayValue || values.birthDate < oldestValue) {
      errors.birthDate = 'La fecha debe estar dentro de los últimos 120 años y no ser futura.'
    }
  }
  if (!values.address?.trim()) {
    errors.address = 'Ingresa tu dirección.'
  } else if (values.address.trim().length < 5 || values.address.trim().length > 255) {
    errors.address = 'La dirección debe tener entre 5 y 255 caracteres.'
  }
  if (!values.region) errors.region = 'Selecciona una región.'
  if (!values.commune) {
    errors.commune = 'Selecciona una comuna.'
  } else if (!nearbyCommunes.has(values.commune)) {
    errors.commune = 'Selecciona una comuna cercana a La Florida.'
  }
  if (!values.acceptedTerms) errors.acceptedTerms = 'Debes aceptar los términos y condiciones.'
  return errors
}

export function validateLogin(values) {
  const errors = {}
  if (!values.email?.trim()) {
    errors.email = 'Ingresa tu correo electrónico.'
  } else if (!emailPattern.test(values.email)) {
    errors.email = 'Ingresa un correo electrónico válido.'
  }
  if (!values.password?.trim()) errors.password = 'Ingresa tu contraseña.'
  return errors
}

export function validatePasswordRecovery(values) {
  const errors = {}
  if (!values.email?.trim()) {
    errors.email = 'Ingresa tu correo electrónico.'
  } else if (!emailPattern.test(values.email)) {
    errors.email = 'Ingresa un correo electrónico válido.'
  }
  return errors
}

export function validatePasswordReset(values) {
  const errors = {}
  if (!values.password?.trim()) {
    errors.password = 'Ingresa una contraseña.'
  } else if (values.password.length < 4 || values.password.length > 10) {
    errors.password = 'La contraseña debe tener entre 4 y 10 caracteres.'
  }
  if (!values.confirmPassword?.trim()) {
    errors.confirmPassword = 'Confirma tu contraseña.'
  } else if (values.password !== values.confirmPassword) {
    errors.confirmPassword = 'Las contraseñas no coinciden.'
  }
  return errors
}

export function validateCheckout(values) {
  const errors = validateContact(values)
  const today = new Date()
  const todayValue = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-')

  if (!values.date) {
    errors.date = 'Selecciona una fecha.'
  } else if (values.date < todayValue) {
    errors.date = 'Selecciona una fecha igual o posterior a hoy.'
  }
  if (!values.time) {
    errors.time = 'Selecciona una hora.'
  } else if (values.date === todayValue) {
    const currentTime = [
      String(today.getHours()).padStart(2, '0'),
      String(today.getMinutes()).padStart(2, '0'),
    ].join(':')
    if (values.time <= currentTime) errors.time = 'Selecciona un horario posterior a la hora actual.'
  }
  if (!values.paymentMethod) errors.paymentMethod = 'Selecciona una opción de pago.'
  return errors
}
