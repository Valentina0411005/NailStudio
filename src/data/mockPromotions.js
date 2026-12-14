import gelImage from '../assets/hello-nails/UnasGel-v5.webp'
import nailArtImage from '../assets/hello-nails/NailArt-v4.webp'
import polygelImage from '../assets/hello-nails/SoftGel-v4.webp'
import repairImage from '../assets/hello-nails/UnasAcrilicas-v5.webp'
import pedicureSpaImage from '../assets/hello-nails/Pedicura-Estilo-2.webp'

const offerDates = {
  startDate: '2026-01-01',
  endDate: '2026-12-31',
  status: 'Activa',
}

export const mockPromotions = [
  {
    id: 'momento-manicure',
    serviceId: 'kapping-gel',
    name: 'Kapping gel',
    description: 'Refuerzo de uñas con gel, ahora con 15% de descuento.',
    image: gelImage,
    originalPrice: 28000,
    promotionalPrice: 23800,
    discountPercent: 15,
    serviceDiscounts: { 'kapping-gel': 15 },
    ...offerDates,
  },
  {
    id: 'cuidado-completo',
    serviceId: 'nail-art',
    name: 'Nail art',
    description: 'Personaliza tu esmaltado con 5% de descuento.',
    image: nailArtImage,
    originalPrice: 12000,
    promotionalPrice: 11400,
    discountPercent: 5,
    serviceDiscounts: { 'nail-art': 5 },
    ...offerDates,
  },
  {
    id: 'oferta-unas-polygel',
    serviceId: 'unas-polygel',
    name: 'Uñas de polygel',
    description: 'Extensión de uñas de polygel con 20% de descuento.',
    image: polygelImage,
    originalPrice: 36000,
    promotionalPrice: 28800,
    discountPercent: 20,
    serviceDiscounts: { 'unas-polygel': 20 },
    ...offerDates,
  },
  {
    id: 'oferta-reparacion-unas',
    serviceId: 'reparacion-unas',
    name: 'Reparación de uñas',
    description: 'Reparación puntual de uñas con 5% de descuento.',
    image: repairImage,
    originalPrice: 7000,
    promotionalPrice: 6650,
    discountPercent: 5,
    serviceDiscounts: { 'reparacion-unas': 5 },
    ...offerDates,
  },
  {
    id: 'oferta-pedicure-spa',
    serviceId: 'pedicure-spa',
    name: 'Pedicure spa',
    description: 'Exfoliación e hidratación de pies con 15% de descuento.',
    image: pedicureSpaImage,
    originalPrice: 34000,
    promotionalPrice: 28900,
    discountPercent: 15,
    serviceDiscounts: { 'pedicure-spa': 15 },
    ...offerDates,
  },
]
