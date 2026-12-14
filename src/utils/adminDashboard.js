function isCancelled(operation) {
  return operation.status.toLowerCase().includes('cancel')
}

export function getAdminDashboardMetrics(operations, { month, today, time }) {
  const activeOperations = operations.filter((operation) => !isCancelled(operation))
  const todayReservations = activeOperations.filter((operation) => operation.date === today)
  const monthReservations = activeOperations.filter((operation) => operation.date.slice(0, 7) === month)
  const monthSales = operations
    .filter((operation) => (
      operation.paymentStatus.toLowerCase() === 'pagado'
      && operation.createdAt.slice(0, 7) === month
    ))
    .reduce((total, operation) => total + operation.total, 0)
  const pendingCount = operations.filter(
    (operation) => operation.status.toLowerCase().includes('pendient'),
  ).length
  const confirmedCount = operations.filter(
    (operation) => (
      operation.status.toLowerCase().includes('confirm')
      && !operation.status.toLowerCase().includes('pendient')
    ),
  ).length
  const upcomingReservations = activeOperations
    .filter((operation) => (
      operation.date > today || (operation.date === today && operation.time >= time)
    ))
    .sort((left, right) => (
      `${left.date} ${left.time}`.localeCompare(`${right.date} ${right.time}`)
    ))
    .slice(0, 5)

  return {
    todayReservations,
    monthReservations,
    monthSales,
    pendingCount,
    confirmedCount,
    upcomingReservations,
  }
}
