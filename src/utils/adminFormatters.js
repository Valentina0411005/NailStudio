const currencyFormatter = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  maximumFractionDigits: 0,
})

export function formatAdminCurrency(amount) {
  return currencyFormatter.format(amount)
}

export function formatAdminDate(value) {
  if (!value) return '—'
  const [year, month, day] = value.slice(0, 10).split('-').map(Number)
  return new Intl.DateTimeFormat('es-CL', { dateStyle: 'medium' }).format(
    new Date(year, month - 1, day),
  )
}

export function getAdminRoleLabel(role) {
  return {
    administrator: 'Administrador',
    seller: 'Vendedor',
    customer: 'Cliente',
  }[role] || 'Sin rol'
}

export function getAdminStatusVariant(status) {
  const normalized = status.toLowerCase()
  if (normalized.includes('inactiv') || normalized.includes('cancel')) return 'muted'
  if (normalized.includes('pendient')) return 'gold'
  if (normalized.includes('confirm') || normalized.includes('disponible') || normalized.includes('activ')) return 'green'
  return 'rose'
}
