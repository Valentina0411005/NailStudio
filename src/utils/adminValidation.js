const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const phonePattern = /^[+()\d.\s-]+$/

export function validateServiceForm(values, categories) {
  if (
    !values.name.trim()
    || !values.description.trim()
    || !values.fullDescription.trim()
    || !values.image.trim()
  ) {
    return 'Completa el nombre, las descripciones y la fotografía del servicio.'
  }
  if (!categories.some((category) => category.id === values.categoryId)) {
    return 'Selecciona una categoría válida.'
  }

  const price = Number(values.price)
  const durationMinutes = Number(values.durationMinutes)
  if (!Number.isInteger(price) || price <= 0) {
    return 'El precio debe ser un monto positivo expresado en pesos enteros.'
  }
  if (!Number.isInteger(durationMinutes) || durationMinutes <= 0) {
    return 'La duración debe expresarse en minutos enteros positivos.'
  }
  return ''
}

export function validateCategoryForm(values) {
  if (!values.name.trim() || !values.description.trim()) {
    return 'Completa el nombre y la descripción de la categoría.'
  }
  return ''
}

export function validateAdminUserForm(values, isEditing = false) {
  const password = values.password || ''
  if (!values.name.trim() || !values.email.trim() || !values.phone.trim()) {
    return 'Completa el nombre, el correo electrónico y el teléfono.'
  }
  if (!emailPattern.test(values.email.trim())) {
    return 'Ingresa un correo electrónico válido.'
  }

  const digits = values.phone.replace(/\D/g, '')
  if (!phonePattern.test(values.phone) || digits.length < 8 || digits.length > 15) {
    return 'Ingresa un teléfono válido con 8 a 15 dígitos.'
  }
  if (!['administrator', 'seller', 'customer'].includes(values.role)) {
    return 'Selecciona un rol válido.'
  }
  if ((!isEditing || password) && (password.length < 8 || password.length > 72)) {
    return 'La contraseña debe tener entre 8 y 72 caracteres.'
  }
  return ''
}

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00.000Z`)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export function validatePromotionForm(values) {
  if (!values.name.trim() || !values.description.trim() || !values.image.trim()) {
    return 'Completa el nombre, la descripción y la fotografía de la promoción.'
  }

  const originalPrice = Number(values.originalPrice)
  const promotionalPrice = Number(values.promotionalPrice)
  if (!Number.isInteger(originalPrice) || !Number.isInteger(promotionalPrice)) {
    return 'Los precios deben expresarse en pesos enteros.'
  }
  if (originalPrice <= 0 || promotionalPrice <= 0 || promotionalPrice >= originalPrice) {
    return 'El precio promocional debe ser positivo y menor que el precio original.'
  }
  if (!isValidDate(values.startDate) || !isValidDate(values.endDate)) {
    return 'Selecciona fechas válidas para la promoción.'
  }
  if (values.startDate > values.endDate) {
    return 'La fecha de término no puede ser anterior a la fecha de inicio.'
  }
  const serviceDiscounts = values.serviceDiscounts || {}
  if (!Object.keys(serviceDiscounts).length) {
    return 'Asocia al menos un servicio a la promoción.'
  }
  if (Object.values(serviceDiscounts).some((discount) => ![5, 15, 20].includes(Number(discount)))) {
    return 'Los descuentos por servicio deben ser 5%, 15% o 20%.'
  }
  return ''
}
