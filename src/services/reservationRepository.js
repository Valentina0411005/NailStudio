import { createInMemoryReservationRepository } from '../repositories/inMemoryReservationRepository.js'
import { selectRepository } from './repositoryProvider.js'
import { serviceRepository } from './serviceRepository.js'

export const reservationRepository = selectRepository({
  moduleName: 'reservations',
  inMemoryRepository: createInMemoryReservationRepository({ serviceRepository }),
})
