function cloneReservation(reservation) {
  return {
    ...reservation,
    customer: { ...reservation.customer },
    appointment: { ...reservation.appointment },
    items: reservation.items.map((item) => ({ ...item })),
  }
}

export function createInMemoryReservationRepository({ serviceRepository } = {}) {
  const reservations = []
  const appointmentTimes = ['10:00', '11:30', '13:00', '15:00', '16:30']

  return {
    async getAvailability({ date }) {
      if (!date) return []
      return appointmentTimes.map((time) => ({ time, available: true }))
    },
    async createDemo(details) {
      if (!details.items?.length) {
        throw new Error('Agrega al menos un servicio antes de continuar.')
      }

      const { customer, appointment, items, subtotal, discount, total, paymentMethod } = details
      const reservation = {
        id: `NS-DEMO-${String(reservations.length + 1).padStart(4, '0')}`,
        status: 'Pendiente de confirmación',
        paymentStatus: 'Pendiente',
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

      if (serviceRepository) {
        if (typeof serviceRepository.reserveStock !== 'function') {
          throw new Error('El control de cupos no está configurado para las reservas.')
        }
        await serviceRepository.reserveStock(items.map((item) => item.id))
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
      if (!['Pendiente de confirmación', 'Confirmada', 'Finalizada', 'Cancelada'].includes(status)) {
        throw new Error('El estado de la reserva no es válido.')
      }
      reservation.status = status
      return cloneReservation(reservation)
    },
  }
}
