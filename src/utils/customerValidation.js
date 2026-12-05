const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const phonePattern = /^[+()\d.\s-]+$/

export function validateContactMessage(values) {
  const errors = {}
  if (!values.name?.trim()) errors.name = 'Ingresa tu nombre.'
  if (!values.email?.trim()) {
    errors.email = 'Ingresa tu correo electrónico.'
  } else if (!emailPattern.test(values.email.trim())) {
    errors.email = 'Ingresa un correo electrónico válido.'
  }
  if (!values.subject?.trim()) errors.subject = 'Ingresa un asunto.'
  if (!values.message?.trim()) {
    errors.message = 'Escribe tu mensaje.'
  } else if (values.message.trim().length < 10) {
    errors.message = 'El mensaje debe tener al menos 10 caracteres.'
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
  } else if (!emailPattern.test(values.email.trim())) {
    errors.email = 'Ingresa un correo electrónico válido.'
  }
  if (!values.phone?.trim()) {
    errors.phone = 'Ingresa tu teléfono.'
  } else if (!phonePattern.test(values.phone) || digits.length < 8 || digits.length > 15) {
    errors.phone = 'Ingresa un teléfono válido con 8 a 15 dígitos.'
  }

  return errors
}

export function validateRegistration(values) {
  const errors = validateContact(values)
  if (!values.password?.trim()) {
    errors.password = 'Ingresa una contraseña.'
  } else if (values.password.length < 8) {
    errors.password = 'La contraseña debe tener al menos 8 caracteres.'
  }
  if (!values.confirmPassword?.trim()) {
    errors.confirmPassword = 'Confirma tu contraseña.'
  } else if (values.password !== values.confirmPassword) {
    errors.confirmPassword = 'Las contraseñas no coinciden.'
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
  if (!values.time) errors.time = 'Selecciona una hora.'
  if (!values.paymentMethod) errors.paymentMethod = 'Selecciona una opción de pago.'
  return errors
}
