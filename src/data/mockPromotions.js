import manicureImage from '../assets/hello-nails/ManiTrad-v4.webp'
import careImage from '../assets/hello-nails/PediSemi-v4.webp'

export const mockPromotions = [
  {
    id: 'momento-manicure',
    name: 'Momento manicure',
    description: 'Precio para manicure tradicional durante una visita.',
    image: manicureImage,
    originalPrice: 22000,
    promotionalPrice: 18000,
    discountPercent: 18,
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    status: 'Activa',
  },
  {
    id: 'cuidado-completo',
    name: 'Cuidado completo',
    description: 'Precio promocional para un servicio de cuidado de uñas.',
    image: careImage,
    originalPrice: 32000,
    promotionalPrice: 26000,
    discountPercent: 19,
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    status: 'Activa',
  },
]
