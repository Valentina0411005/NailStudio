import { createInMemoryReservationRepository } from '../repositories/inMemoryReservationRepository.js'
import { selectRepository } from './repositoryProvider.js'

export const reservationRepository = selectRepository({
  moduleName: 'reservations',
  inMemoryRepository: createInMemoryReservationRepository(),
})
