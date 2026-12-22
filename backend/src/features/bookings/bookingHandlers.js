import { randomBytes, randomUUID } from 'node:crypto';
import { fail, text } from '../../utils/http.js';

const active = booking => !['TU_CHOI', 'DA_HUY'].includes(booking.status);
const timeAt = (date, hour) => new Date(`${date}T${hour}:00+07:00`).getTime();

function shortBookingId(bookings) {
  const used = new Set(bookings.map(item => item.id));
  let id;
  do id = `DS-${randomBytes(4).toString('hex').toUpperCase()}`;
  while (used.has(id));
  return id;
}

export function createBooking({ state, own, payload }) {
  if (own.role !== 'customer') fail('Chỉ khách hàng được tạo đơn đặt sân.', 403);
  const court = state.courts.find(item => item.id === payload.courtId);
  const slot = court?.slots.find(item => item.id === payload.slotId);
  const date = text(payload.date);
  const method = text(payload.paymentMethod);
  const contact = payload.contact || {};
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

  if (!court || court.status !== 'ACTIVE' || !slot || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date < today || timeAt(date, slot.start) <= Date.now()) {
    fail('Sân hoặc khung giờ không hợp lệ.');
  }
  if (!['CASH', 'QR'].includes(method)) fail('Hình thức thanh toán không hợp lệ.');
  if (!text(contact.name) || !text(contact.phone) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text(contact.email))) {
    fail('Thông tin liên hệ không hợp lệ.');
  }
  if (state.bookings.some(item => item.courtId === court.id && item.date === date && item.slotId === slot.id && active(item))) {
    fail('Khung giờ đã được đặt.', 409);
  }

  const booking = {
    id: shortBookingId(state.bookings),
    customerId: own.id,
    contact: { name: text(contact.name), phone: text(contact.phone), email: text(contact.email), note: text(contact.note) },
    courtId: court.id,
    date,
    slotId: slot.id,
    total: slot.price,
    status: 'CHO_XAC_NHAN',
    createdAt: new Date().toISOString(),
    paymentStatus: method === 'CASH' ? 'CHUA_THANH_TOAN' : 'DA_THANH_TOAN',
    paymentMethod: method
  };
  state.bookings.unshift(booking);
  if (method !== 'CASH') {
    state.transactions.unshift({
      id: `GD-${randomUUID()}`,
      bookingId: booking.id,
      amount: slot.price,
      method: 'ONLINE_SIMULATION',
      status: 'DA_THANH_TOAN',
      paidAt: new Date().toISOString()
    });
  }
}

export function updateBookingStatus({ state, own, admin, payload }) {
  const booking = state.bookings.find(item => item.id === payload.id);
  if (!booking) fail('Không tìm thấy đơn.', 404);
  const court = state.courts.find(item => item.id === booking.courtId);
  const slot = court?.slots.find(item => item.id === booking.slotId);
  const next = payload.status;

  if (next === 'DA_HUY') {
    if (!admin && !(own.role === 'customer' && booking.customerId === own.id)) fail('Bạn không có quyền hủy đơn này.', 403);
    if (!['CHO_XAC_NHAN', 'DA_XAC_NHAN'].includes(booking.status) || !slot || timeAt(booking.date, slot.start) - Date.now() < (admin ? 1 : 2 * 3600000) || !text(payload.reason)) {
      fail('Đơn không còn trong thời hạn hủy.');
    }
    booking.cancellationReason = text(payload.reason);
    booking.cancelledAt = new Date().toISOString();
  } else {
    if (!admin) fail('Bạn không có quyền xử lý đơn này.', 403);
    if (next === 'DA_XAC_NHAN' && booking.status !== 'CHO_XAC_NHAN') fail('Đơn không còn chờ xác nhận.');
    if (next === 'TU_CHOI' && (booking.status !== 'CHO_XAC_NHAN' || !text(payload.reason))) fail('Không thể từ chối đơn này.');
    if (next === 'TU_CHOI') booking.cancellationReason = text(payload.reason);
    if (next === 'HOAN_THANH' && (booking.status !== 'DA_XAC_NHAN' || booking.paymentStatus !== 'DA_THANH_TOAN' || !slot || timeAt(booking.date, slot.end) > Date.now())) {
      fail('Đơn chưa đủ điều kiện hoàn thành.');
    }
    if (!['DA_XAC_NHAN', 'TU_CHOI', 'HOAN_THANH'].includes(next)) fail('Trạng thái không hợp lệ.');
  }
  booking.status = next;
}

export function payBooking({ state, own, admin, payload }) {
  const booking = state.bookings.find(item => item.id === payload.id);
  if (!booking) fail('Không tìm thấy đơn.', 404);
  const onsite = payload.method === 'CASH';
  const canPay = onsite ? admin : own.role === 'customer' && booking.customerId === own.id && payload.method === 'DEMO';
  if (!canPay) fail('Bạn không có quyền ghi nhận thanh toán này.', 403);
  if (booking.paymentStatus === 'DA_THANH_TOAN' || ['DA_HUY', 'TU_CHOI'].includes(booking.status)) fail('Đơn không thể thanh toán.');
  if (onsite && booking.status !== 'DA_XAC_NHAN') fail('Chỉ được ghi nhận tiền mặt cho đơn đã xác nhận.', 403);
  if (onsite !== (booking.paymentMethod === 'CASH')) fail('Phương thức thanh toán không phù hợp với đơn.', onsite ? 400 : 403);

  booking.paymentStatus = 'DA_THANH_TOAN';
  state.transactions.push({
    id: `GD-${randomUUID()}`,
    bookingId: booking.id,
    amount: booking.total,
    method: onsite ? 'THANH_TOAN_TAI_SAN' : 'ONLINE_SIMULATION',
    status: 'DA_THANH_TOAN',
    paidAt: new Date().toISOString()
  });
}
