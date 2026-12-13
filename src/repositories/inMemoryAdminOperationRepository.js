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
      const demoOperation = operations.find((item) => item.id === id)
      if (demoOperation) {
        demoOperation.status = status
        return cloneOperation(demoOperation)
      }
      const reservation = await reservationRepository.getById(id)
      if (!reservation) return null
      const updated = await reservationRepository.updateStatus(id, status)
      return updated ? fromCustomerReservation(updated) : null
    },
  }
}
