import manicureImage from '../assets/manicure-detail.jpg'
import careImage from '../assets/nail-care.jpg'

export const mockPromotions = [
  {
    id: 'momento-manicure',
    name: 'Momento manicure',
    description: 'Precio demostrativo para manicure tradicional durante una visita de ejemplo.',
    image: manicureImage,
    originalPrice: 22000,
    promotionalPrice: 18000,
    discountPercent: 18,
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    status: 'Demostrativa',
  },
  {
    id: 'cuidado-completo',
    name: 'Cuidado completo',
    description: 'Ejemplo de precio promocional para un servicio de cuidado de uñas.',
    image: careImage,
    originalPrice: 32000,
    promotionalPrice: 26000,
    discountPercent: 19,
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    status: 'Demostrativa',
  },
]
