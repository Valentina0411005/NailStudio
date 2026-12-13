import { reservationRepository } from '../services/reservationRepository.js'

function cloneOperation(operation) {
  return {
    ...operation,
    customer: { ...operation.customer },
    services: operation.services.map((service) => ({ ...service })),
  }
}

function fromCustomerReservation(reservation) {
  return {
    id: reservation.id,
    customer: {
      name: `${reservation.customer.firstName} ${reservation.customer.lastName}`,
      email: reservation.customer.email,
      phone: reservation.customer.phone,
    },
    services: reservation.items.map((item) => ({ ...item })),
    date: reservation.appointment.date,
    time: reservation.appointment.time,
    status: reservation.status,
    paymentStatus: reservation.paymentStatus,
    total: reservation.total,
    createdAt: reservation.createdAt,
    isCustomerReservation: true,
  }
}

export function createInMemoryAdminOperationRepository(initialOperations = []) {
  const operations = initialOperations.map(cloneOperation)

  async function getAll() {
    const customerReservations = (await reservationRepository.getAll()).map(fromCustomerReservation)
    return [...operations, ...customerReservations]
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
      .map(cloneOperation)
  }

  return {
    getAll,
    async getById(id) {
      const operation = (await getAll()).find((item) => item.id === id)
      return operation || null
    },
    async updateStatus(id, status) {
      const operation = (await getAll()).find(
        (item) => item.id === id && item.isCustomerReservation,
      )
      if (!operation) return null
      const reservation = await reservationRepository.updateStatus(id, status)
      return reservation ? fromCustomerReservation(reservation) : null
    },
  }
}
