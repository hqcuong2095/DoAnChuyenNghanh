export const money = value => `${new Intl.NumberFormat('vi-VN').format(Number(value || 0))}đ`;
export const formatDate = value => value ? new Date(`${value}T00:00:00`).toLocaleDateString('vi-VN') : '—';
export const formatDateTime = value => value ? new Date(value).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }) : '—';
export const dateTime = (date, time) => new Date(`${date}T${time}:00+07:00`);
export const initials = name => name.split(' ').map(part => part[0]).slice(-2).join('').toUpperCase();

export const statusText = {
  CHO_XAC_NHAN: 'Chờ xác nhận',
  DA_XAC_NHAN: 'Đã xác nhận',
  HOAN_THANH: 'Hoàn thành',
  TU_CHOI: 'Từ chối',
  DA_HUY: 'Đã hủy'
};

export const statusClass = {
  CHO_XAC_NHAN: 'status-pending',
  DA_XAC_NHAN: 'status-success',
  HOAN_THANH: 'status-info',
  TU_CHOI: 'status-danger',
  DA_HUY: 'status-neutral'
};

export const isActiveBooking = booking => ['CHO_XAC_NHAN', 'DA_XAC_NHAN', 'HOAN_THANH'].includes(booking.status);
export const validForReport = booking => ['DA_XAC_NHAN', 'HOAN_THANH'].includes(booking.status);
export const canRecordCashPayment = booking => booking?.status === 'DA_XAC_NHAN' && booking.paymentMethod === 'CASH' && booking.paymentStatus !== 'DA_THANH_TOAN';

export function canCancel(booking, role, court, slot) {
  if (!booking || !['CHO_XAC_NHAN', 'DA_XAC_NHAN'].includes(booking.status) || !slot) return false;
  const hours = (dateTime(booking.date, slot.start) - new Date()) / 3600000;
  return role === 'admin' ? hours > 0 : hours >= 2;
}

export function canComplete(booking, court, slot) {
  return Boolean(booking && booking.status === 'DA_XAC_NHAN' && booking.paymentStatus === 'DA_THANH_TOAN' && slot && new Date() >= dateTime(booking.date, slot.end));
}

export function overlaps(startA, endA, startB, endB) {
  return Math.max(startA, startB) < Math.min(endA, endB);
}

export function getSlotState({ bookings, courtId, date, slotId }) {
  return bookings.some(item => item.courtId === courtId && item.date === date && item.slotId === slotId && isActiveBooking(item)) ? 'booked' : 'free';
}

export function getAvailableCourtSlots(court, date, bookings, now = new Date()) {
  if (court.status !== 'ACTIVE' || !date) return [];
  return court.slots.filter(slot => dateTime(date, slot.start) > now &&
    getSlotState({ bookings, courtId: court.id, date, slotId: slot.id }) === 'free');
}
