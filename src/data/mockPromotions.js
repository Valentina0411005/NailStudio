import manicureImage from '../assets/manicure-detail.jpg'
import careImage from '../assets/nail-care.jpg'

export const mockPromotions = [
  {
    id: 'momento-manicure',
    name: 'Momento manicure',
    description: 'Elige uno de estos cinco servicios y reserva con descuento.',
    image: manicureImage,
    originalPrice: 22000,
    promotionalPrice: 18000,
    discountPercent: 18,
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    status: 'Activa',
    serviceDiscounts: {
      'reparacion-unas': 5,
      'kapping-gel': 15,
      'manicure-rusa': 15,
      'nail-art': 5,
      'unas-polygel': 20,
    },
  },
  {
    id: 'cuidado-completo',
    name: 'Cuidado completo',
    description: 'Elige uno de estos cinco servicios y reserva con descuento.',
    image: careImage,
    originalPrice: 32000,
    promotionalPrice: 26000,
    discountPercent: 19,
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    status: 'Activa',
    serviceDiscounts: {
      'reparacion-unas': 5,
      'kapping-gel': 15,
      'manicure-rusa': 15,
      'nail-art': 5,
      'unas-polygel': 20,
    },
  },
]
