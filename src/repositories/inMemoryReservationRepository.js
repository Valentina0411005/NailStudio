function cloneReservation(reservation) {
  return {
    ...reservation,
    customer: { ...reservation.customer },
    appointment: { ...reservation.appointment },
    items: reservation.items.map((item) => ({ ...item })),
  }
}

export function createInMemoryReservationRepository() {
  const reservations = []

  return {
    async createDemo(details) {
      if (!details.items?.length) {
        throw new Error('Agrega al menos un servicio antes de continuar.')
      }

      const { customer, appointment, items, subtotal, discount, total, paymentMethod } = details
      const reservation = {
        id: `NS-DEMO-${String(reservations.length + 1).padStart(4, '0')}`,
        status: 'Pendiente de confirmación',
        paymentStatus: 'No se procesó ningún pago',
        createdAt: new Date().toISOString(),
        customer: {
          firstName: customer.firstName,
          lastName: customer.lastName,
          email: customer.email,
          phone: customer.phone,
        },
        appointment: {
          date: appointment.date,
          time: appointment.time,
        },
        items: items.map(({ id, name, price, durationMinutes }) => ({
          id,
          name,
          price,
          durationMinutes,
        })),
        subtotal,
        discount,
        total,
        paymentMethod,
      }

      reservations.push(reservation)
      return cloneReservation(reservation)
    },
    async getById(id) {
      const reservation = reservations.find((item) => item.id === id)
      return reservation ? cloneReservation(reservation) : null
    },
    async getAll() {
      return reservations.map(cloneReservation)
    },
    async getByCustomerEmail(email) {
      const normalizedEmail = email.trim().toLowerCase()
      return reservations
        .filter((reservation) => reservation.customer.email.trim().toLowerCase() === normalizedEmail)
        .map(cloneReservation)
    },
    async updateStatus(id, status) {
      const reservation = reservations.find((item) => item.id === id)
      if (!reservation) return null
      reservation.status = status
      return cloneReservation(reservation)
    },
  }
}
