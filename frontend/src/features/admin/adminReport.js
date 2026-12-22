import { todayString } from '../../store/data';
import { validForReport } from '../../utils';

export function defaultReportFilters() {
  return { courtId: 'all', month: todayString().slice(0, 7) };
}

export function buildAdminReport({ bookings, transactions, courts, filters }) {
  const { courtId, month } = filters;
  const rows = courts.filter(court => courtId === 'all' || court.id === courtId)
    .map(court => ({ courtId: court.id, name: court.name, bookingCount: 0, paidOrders: 0, revenue: 0 }));
  const rowsByCourt = new Map(rows.map(row => [row.courtId, row]));
  const paidByBooking = new Map();
  for (const transaction of transactions) {
    if (transaction.status === 'DA_THANH_TOAN' && !paidByBooking.has(transaction.bookingId)) {
      paidByBooking.set(transaction.bookingId, Number(transaction.amount) || 0);
    }
  }
  for (const booking of bookings) {
    const row = rowsByCourt.get(booking.courtId);
    if (!row || !validForReport(booking) || !booking.date.startsWith(month)) continue;
    row.bookingCount += 1;
    if (!paidByBooking.has(booking.id)) continue;
    row.paidOrders += 1;
    row.revenue += paidByBooking.get(booking.id);
  }

  const totals = rows.reduce((sum, row) => ({
    bookingCount: sum.bookingCount + row.bookingCount,
    paidOrders: sum.paidOrders + row.paidOrders,
    revenue: sum.revenue + row.revenue
  }), { bookingCount: 0, paidOrders: 0, revenue: 0 });
  const label = `Tháng ${month.split('-').reverse().join('/')}`;
  return { rows, ...totals, label };
}
