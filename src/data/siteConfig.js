export const siteConfig = {
  name: 'NailStudio',
  description: 'Un espacio para regalarte un momento de cuidado y bienestar.',
  contact: {
    email: 'nailsstudio426@gmail.com',
    phone: '+56 9 0000 0000',
    phoneLink: '+56900000000',
  },
  openingHours: [
    { days: 'Lunes a viernes', hours: '09:00 a 18:00' },
    { days: 'Sábados', hours: '10:00 a 15:00' },
    { days: 'Domingos', hours: 'Cerrado' },
  ],
  socialLinks: [
    { label: 'Instagram', href: import.meta.env.VITE_INSTAGRAM_URL },
    { label: 'Facebook', href: import.meta.env.VITE_FACEBOOK_URL },
    { label: 'TikTok', href: import.meta.env.VITE_TIKTOK_URL },
  ].filter((link) => Boolean(link.href)),
}
