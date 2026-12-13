import { adminOperationRepository } from '../../src/services/adminOperationRepository.js'
import { reservationRepository } from '../../src/services/reservationRepository.js'
import { serviceRepository } from '../../src/services/serviceRepository.js'

describe('admin operation reservation status', () => {
  it('allows administrators to finalize a real customer reservation', async () => {
    const service = await serviceRepository.getById('kapping-gel')
    const reservation = await reservationRepository.createDemo({
      customer: {
        firstName: 'Cliente',
        lastName: 'Prueba',
        email: 'reserva-finalizada@example.com',
        phone: '+56 9 1234 5678',
      },
      appointment: { date: '2026-12-20', time: '10:00' },
      items: [service],
      subtotal: service.price,
      discount: 0,
      total: service.price,
      paymentMethod: 'presencial',
    })

    const operation = await adminOperationRepository.getById(reservation.id)
    expect(operation.isCustomerReservation).toBe(true)
    expect((await adminOperationRepository.updateStatus(reservation.id, 'Finalizada')).status)
      .toBe('Finalizada')
    expect(await adminOperationRepository.updateStatus('NS-DEMO-1005', 'Finalizada')).toBeNull()
  })
})
