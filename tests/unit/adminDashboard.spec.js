import { getAdminDashboardMetrics } from '../../src/utils/adminDashboard.js'

describe('admin dashboard metrics', () => {
  it('counts this month’s paid sales and active appointment schedule', () => {
    const operations = [
      {
        id: 'later',
        date: '2026-12-15',
        time: '11:00',
        status: 'Confirmada',
        paymentStatus: 'Pagado',
        createdAt: '2026-12-13T10:00:00',
        total: 25000,
        customer: { name: 'Cliente B' },
        services: [],
      },
      {
        id: 'cancelled',
        date: '2026-12-14',
        time: '12:00',
        status: 'Cancelada',
        paymentStatus: 'Pagado',
        createdAt: '2026-12-12T10:00:00',
        total: 18000,
        customer: { name: 'Cliente C' },
        services: [],
      },
      {
        id: 'unpaid',
        date: '2026-12-14',
        time: '15:00',
        status: 'Pendiente de confirmación',
        paymentStatus: 'Pendiente',
        createdAt: '2026-12-14T10:00:00',
        total: 12000,
        customer: { name: 'Cliente A' },
        services: [],
      },
      {
        id: 'last-month',
        date: '2026-11-30',
        time: '10:00',
        status: 'Finalizada',
        paymentStatus: 'Pagado',
        createdAt: '2026-11-30T10:00:00',
        total: 40000,
        customer: { name: 'Cliente D' },
        services: [],
      },
    ]

    const metrics = getAdminDashboardMetrics(operations, {
      month: '2026-12',
      today: '2026-12-14',
      time: '13:00',
    })

    expect(metrics.monthSales).toBe(43000)
    expect(metrics.todayReservations.map((reservation) => reservation.id)).toEqual(['unpaid'])
    expect(metrics.monthReservations.map((reservation) => reservation.id))
      .toEqual(['later', 'unpaid'])
    expect(metrics.upcomingReservations.map((reservation) => reservation.id))
      .toEqual(['unpaid', 'later'])
    expect(metrics.pendingCount).toBe(1)
    expect(metrics.confirmedCount).toBe(1)
  })
})
