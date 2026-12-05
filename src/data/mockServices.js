import { createService } from '../models/service.js'

export const mockServices = [
  createService({
    id: 'manicure-clasica',
    name: 'Manicure clásica',
    description: 'Servicio de ejemplo para validar el acceso a datos en memoria.',
    durationMinutes: 45,
    price: 0,
  }),
  createService({
    id: 'pedicure-clasica',
    name: 'Pedicure clásica',
    description: 'Servicio de ejemplo; reemplazar con información acordada con el equipo.',
    durationMinutes: 60,
    price: 0,
  }),
]
