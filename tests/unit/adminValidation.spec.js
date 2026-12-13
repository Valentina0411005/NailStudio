import {
  validateAdminUserForm,
  validateCategoryForm,
  validatePromotionForm,
  validateServiceForm,
} from '../../src/utils/adminValidation.js'

describe('administrative form validation', () => {
  const categories = [{ id: 'manicure', name: 'Manicure' }]

  it('requires a valid category, positive integer price and duration for services', () => {
    const values = {
      name: 'Manicure',
      description: 'Descripción',
      fullDescription: 'Descripción completa',
      image: '/images/manicure.jpg',
      categoryId: 'manicure',
      price: '18000',
      stock: '5',
      durationMinutes: '45',
    }

    expect(validateServiceForm(values, categories)).toBe('')
    expect(validateServiceForm({ ...values, price: '0' }, categories))
      .toBe('El precio debe ser un monto positivo expresado en pesos enteros.')
    expect(validateServiceForm({ ...values, durationMinutes: '45.5' }, categories))
      .toBe('La duración debe expresarse en minutos enteros positivos.')
    expect(validateServiceForm({ ...values, stock: '-1' }, categories))
      .toBe('Los cupos disponibles deben ser un entero igual o mayor que cero.')
    expect(validateServiceForm({ ...values, stock: '1.5' }, categories))
      .toBe('Los cupos disponibles deben ser un entero igual o mayor que cero.')
    expect(validateServiceForm({ ...values, categoryId: 'missing' }, categories))
      .toBe('Selecciona una categoría válida.')
  })

  it('requires category name and description', () => {
    expect(validateCategoryForm({ name: ' ', description: 'Cuidado de manos' }))
      .toBe('Completa el nombre y la descripción de la categoría.')
    expect(validateCategoryForm({ name: 'Manicure', description: 'Cuidado de manos' })).toBe('')
  })

  it('validates user contact formats and role', () => {
    const values = {
      name: 'Usuario demo',
      email: 'demo@example.com',
      phone: '+56 9 1234 5678',
      role: 'customer',
    }

    expect(validateAdminUserForm(values)).toBe('')
    expect(validateAdminUserForm({ ...values, email: 'correo-invalido' }))
      .toBe('Ingresa un correo electrónico válido.')
    expect(validateAdminUserForm({ ...values, phone: '123' }))
      .toBe('Ingresa un teléfono válido con 8 a 15 dígitos.')
    expect(validateAdminUserForm({ ...values, role: 'owner' }))
      .toBe('Selecciona un rol válido.')
    expect(validateAdminUserForm(values, { requirePassword: true }))
      .toBe('La contraseña debe tener entre 8 y 72 caracteres.')
    expect(validateAdminUserForm({ ...values, password: 'secure-pass' }, { requirePassword: true })).toBe('')
  })

  it('validates promotional prices and calendar dates', () => {
    const values = {
      name: 'Oferta de prueba',
      description: 'Precio especial',
      image: '/images/promotion.jpg',
      originalPrice: '20000',
      promotionalPrice: '15000',
      startDate: '2026-12-05',
      endDate: '2026-12-31',
    }

    expect(validatePromotionForm(values)).toBe('')
    expect(validatePromotionForm({ ...values, promotionalPrice: '20000' }))
      .toBe('El precio promocional debe ser positivo y menor que el precio original.')
    expect(validatePromotionForm({ ...values, startDate: '2026-02-31' }))
      .toBe('Selecciona fechas válidas para la promoción.')
    expect(validatePromotionForm({ ...values, startDate: '2026-12-31', endDate: '2026-12-05' }))
      .toBe('La fecha de término no puede ser anterior a la fecha de inicio.')
    expect(validatePromotionForm(values, { requireServiceDiscounts: true }))
      .toBe('Selecciona al menos un servicio y asígnale un descuento de 5%, 15% o 20%.')
    expect(validatePromotionForm({
      ...values,
      serviceDiscounts: { 'service-1': 15 },
    }, { requireServiceDiscounts: true })).toBe('')
  })
})
