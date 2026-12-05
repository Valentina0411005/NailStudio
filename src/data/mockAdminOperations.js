function dateOffset(offset) {
  const date = new Date()
  date.setHours(12, 0, 0, 0)
  date.setDate(date.getDate() + offset)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function createdAtOffset(minutes) {
  return new Date(Date.now() - minutes * 60 * 1000).toISOString()
}

export const mockAdminOperations = [
  {
    id: 'NS-DEMO-1001',
    customer: {
      name: 'Cliente de ejemplo',
      email: 'reserva1@nailstudio.example',
      phone: '+56 9 1111 1001',
    },
    services: [{ id: 'manicure-tradicional', name: 'Manicure tradicional', price: 18000, durationMinutes: 45 }],
    date: dateOffset(0),
    time: '10:30',
    status: 'Pendiente',
    paymentStatus: 'Sin cobro · demostración',
    total: 18000,
    createdAt: createdAtOffset(12),
  },
  {
    id: 'NS-DEMO-1002',
    customer: {
      name: 'Andrea Ejemplo',
      email: 'reserva2@nailstudio.example',
      phone: '+56 9 1111 1002',
    },
    services: [
      { id: 'manicure-permanente', name: 'Manicure permanente', price: 26000, durationMinutes: 75 },
      { id: 'nail-art', name: 'Nail art', price: 12000, durationMinutes: 40 },
    ],
    date: dateOffset(0),
    time: '12:00',
    status: 'Confirmada',
    paymentStatus: 'Sin cobro · demostración',
    total: 38000,
    createdAt: createdAtOffset(38),
  },
  {
    id: 'NS-DEMO-1003',
    customer: {
      name: 'María Ejemplo',
      email: 'reserva3@nailstudio.example',
      phone: '+56 9 1111 1003',
    },
    services: [{ id: 'manicure-rusa', name: 'Manicure rusa', price: 30000, durationMinutes: 90 }],
    date: dateOffset(0),
    time: '15:00',
    status: 'Confirmada',
    paymentStatus: 'Sin cobro · demostración',
    total: 30000,
    createdAt: createdAtOffset(70),
  },
  {
    id: 'NS-DEMO-1004',
    customer: {
      name: 'Sofía Ejemplo',
      email: 'reserva4@nailstudio.example',
      phone: '+56 9 1111 1004',
    },
    services: [{ id: 'pedicure-spa', name: 'Pedicure spa', price: 34000, durationMinutes: 90 }],
    date: dateOffset(1),
    time: '11:00',
    status: 'Pendiente',
    paymentStatus: 'Sin cobro · demostración',
    total: 34000,
    createdAt: createdAtOffset(120),
  },
  {
    id: 'NS-DEMO-1005',
    customer: {
      name: 'Valeria Ejemplo',
      email: 'reserva5@nailstudio.example',
      phone: '+56 9 1111 1005',
    },
    services: [{ id: 'manicure-tradicional', name: 'Manicure tradicional', price: 18000, durationMinutes: 45 }],
    date: dateOffset(-2),
    time: '16:00',
    status: 'Finalizada (demo)',
    paymentStatus: 'No se procesó ningún pago',
    total: 18000,
    createdAt: createdAtOffset(240),
  },
]
