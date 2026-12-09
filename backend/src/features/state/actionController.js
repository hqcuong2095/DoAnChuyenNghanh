import { randomBytes, randomUUID } from 'node:crypto';
import { readJson, sendJson } from '../../utils/http.js';
import { hashPassword, requireAccount, verifyPassword } from '../auth/sessionService.js';
import { mutateState, readState } from './stateService.js';
import { visibleState } from './visibleState.js';

const fail = (message, status = 400) => { throw Object.assign(new Error(message), { status }); };
const text = value => String(value || '').trim();
const active = booking => !['TU_CHOI', 'DA_HUY'].includes(booking.status);
const timeAt = (date, hour) => new Date(`${date}T${hour}:00+07:00`).getTime();
const shortBookingId = bookings => {
  const used = new Set(bookings.map(item => item.id));
  let id;
  do id = `DS-${randomBytes(4).toString('hex').toUpperCase()}`;
  while (used.has(id));
  return id;
};

async function mutate(account, type, payload) {
  await mutateState(state => {
  const admin = account.role === 'admin';
  const own = state.accounts.find(item => item.id === account.id);
  if (!own || own.status !== 'HOAT_DONG') fail('Phiên đăng nhập không còn hợp lệ.', 401);

  if (type === 'profile.update') {
    const name = text(payload.name), phone = text(payload.phone), email = text(payload.email).toLowerCase() || null;
    if (!name || !phone || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) fail('Thông tin cá nhân không hợp lệ.');
    if (email && state.accounts.some(item => item.id !== own.id && item.email?.toLowerCase() === email)) fail('Email đã được sử dụng.', 409);
    state.accounts = state.accounts.map(item => item.id === own.id ? { ...item, name, phone, email } : item);
  } else if (type === 'profile.password') {
    if (!verifyPassword(payload.currentPassword, own.passwordHash)) fail('Mật khẩu hiện tại không đúng.', 403);
    if (typeof payload.newPassword !== 'string' || payload.newPassword.length < 8) fail('Mật khẩu mới cần tối thiểu 8 ký tự.');
    state.accounts = state.accounts.map(item => item.id === own.id ? { ...item, passwordHash: hashPassword(payload.newPassword) } : item);
  } else if (type === 'admin.create') {
    if (!admin) fail('Chỉ quản trị viên được tạo tài khoản quản trị.', 403);
    const name = text(payload.name), username = text(payload.username), email = text(payload.email).toLowerCase(), phone = text(payload.phone);
    if (!name || !/^[a-zA-Z0-9_.]{3,32}$/.test(username) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !phone || typeof payload.password !== 'string' || payload.password.length < 8) fail('Thông tin tài khoản quản trị không hợp lệ.');
    if (state.accounts.some(item => item.username.toLowerCase() === username.toLowerCase() || item.email?.toLowerCase() === email)) fail('Tên đăng nhập hoặc email đã tồn tại.', 409);
    state.accounts.push({ id: `QT-${randomUUID()}`, name, username, email, phone, role: 'admin', status: 'HOAT_DONG', passwordHash: hashPassword(payload.password) });
  } else if (type === 'admin.toggle') {
    if (!admin) fail('Chỉ quản trị viên được khóa tài khoản.', 403);
    const target = state.accounts.find(item => item.id === payload.id);
    if (!target) fail('Không tìm thấy tài khoản.', 404);
    if (target.id === own.id) fail('Không thể tự khóa tài khoản đang dùng.');
    if (target.role === 'admin' && target.status === 'HOAT_DONG' && state.accounts.filter(item => item.role === 'admin' && item.status === 'HOAT_DONG').length <= 1) fail('Không thể khóa quản trị viên cuối cùng.');
    target.status = target.status === 'HOAT_DONG' ? 'KHOA' : 'HOAT_DONG';
  } else if (type === 'admin.customer.delete') {
    if (!admin) fail('Chỉ quản trị viên được xóa tài khoản khách hàng.', 403);
    const target = state.accounts.find(item => item.id === payload.id);
    if (!target) fail('Không tìm thấy tài khoản.', 404);
    if (target.role !== 'customer') fail('Chỉ có thể xóa tài khoản khách hàng.', 403);
    const bookingIds = new Set(state.bookings.filter(item => item.customerId === target.id).map(item => item.id));
    state.transactions = state.transactions.filter(item => !bookingIds.has(item.bookingId));
    state.bookings = state.bookings.filter(item => item.customerId !== target.id);
    state.accounts = state.accounts.filter(item => item.id !== target.id);
  } else if (type === 'court.save') {
    if (!admin) fail('Chỉ quản trị viên được sửa sân.', 403);
    const name = text(payload.name), courtType = text(payload.type), address = text(payload.address);
    const slots = payload.slots;
    if (!name || !courtType || !address || !Array.isArray(slots) || !slots.length) fail('Thông tin sân không hợp lệ.');
    const ordered = slots.map(slot => ({ id: text(slot.id) || `slot-${randomUUID()}`, start: text(slot.start), end: text(slot.end), price: Number(slot.price) })).sort((a, b) => a.start.localeCompare(b.start));
    if (ordered.some((slot, index) => !/^([01]\d|2[0-3]):[0-5]\d$/.test(slot.start) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(slot.end) || slot.end <= slot.start || !Number.isInteger(slot.price) || slot.price < 0 || (index && slot.start < ordered[index - 1].end))) fail('Khung giờ hoặc giá sân không hợp lệ.');
    if (new Set(ordered.map(slot => slot.id)).size !== ordered.length) fail('Mã khung giờ bị trùng.');
    const existing = payload.id ? state.courts.find(item => item.id === payload.id) : null;
    if (payload.id && !existing) fail('Không tìm thấy sân.', 404);
    if (existing && state.bookings.some(item => item.courtId === existing.id && !ordered.some(slot => slot.id === item.slotId))) fail('Không thể xóa khung giờ đã có lịch sử đặt sân.');
    const court = { id: existing?.id || `court-${randomUUID()}`, name, type: courtType, address, status: ['ACTIVE', 'MAINTENANCE'].includes(payload.status) ? payload.status : existing?.status || 'ACTIVE', slots: ordered.map(slot => ({ ...slot, label: `${slot.start} – ${slot.end}` })) };
    state.courts = existing ? state.courts.map(item => item.id === existing.id ? court : item) : [...state.courts, court];
  } else if (type === 'court.status') {
    if (!admin) fail('Chỉ quản trị viên được đổi trạng thái sân.', 403);
    const court = state.courts.find(item => item.id === payload.id);
    if (!court) fail('Không tìm thấy sân.', 404);
    court.status = court.status === 'ACTIVE' ? 'MAINTENANCE' : 'ACTIVE';
  } else if (type === 'court.delete') {
    if (!admin) fail('Chỉ quản trị viên được xóa sân.', 403);
    if (!state.courts.some(item => item.id === payload.id)) fail('Không tìm thấy sân.', 404);
    if (state.bookings.some(item => item.courtId === payload.id)) fail('Sân đã có lịch sử đặt, không thể xóa.');
    state.courts = state.courts.filter(item => item.id !== payload.id);
    state.deletedCourtIds = [...new Set([...state.deletedCourtIds, payload.id])];
  } else if (type === 'booking.create') {
    if (admin) fail('Quản trị viên không thể tạo đơn khách hàng.', 403);
    const court = state.courts.find(item => item.id === payload.courtId);
    const slot = court?.slots.find(item => item.id === payload.slotId);
    const date = text(payload.date), method = text(payload.paymentMethod);
    const contact = payload.contact || {};
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    if (!court || court.status !== 'ACTIVE' || !slot || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date < today || timeAt(date, slot.start) <= Date.now()) fail('Sân hoặc khung giờ không hợp lệ.');
    if (!['CASH', 'MOMO', 'BANK_TRANSFER'].includes(method)) fail('Hình thức thanh toán không hợp lệ.');
    if (!text(contact.name) || !text(contact.phone) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text(contact.email))) fail('Thông tin liên hệ không hợp lệ.');
    if (state.bookings.some(item => item.courtId === court.id && item.date === date && item.slotId === slot.id && active(item))) fail('Khung giờ đã được đặt.', 409);
    const booking = { id: shortBookingId(state.bookings), customerId: own.id, contact: { name: text(contact.name), phone: text(contact.phone), email: text(contact.email), note: text(contact.note) }, courtId: court.id, date, slotId: slot.id, total: slot.price, status: 'CHO_XAC_NHAN', createdAt: new Date().toISOString(), paymentStatus: method === 'CASH' ? 'CHUA_THANH_TOAN' : 'DA_THANH_TOAN', paymentMethod: method };
    state.bookings.unshift(booking);
    if (method !== 'CASH') state.transactions.unshift({ id: `GD-${randomUUID()}`, bookingId: booking.id, amount: slot.price, method: 'ONLINE_SIMULATION', status: 'DA_THANH_TOAN', paidAt: new Date().toISOString() });
  } else if (type === 'booking.status') {
    const booking = state.bookings.find(item => item.id === payload.id);
    if (!booking) fail('Không tìm thấy đơn.', 404);
    const court = state.courts.find(item => item.id === booking.courtId);
    const slot = court?.slots.find(item => item.id === booking.slotId);
    const next = payload.status;
    if (next === 'DA_HUY') {
      if (!admin && booking.customerId !== own.id) fail('Bạn không có quyền hủy đơn này.', 403);
      if (!['CHO_XAC_NHAN', 'DA_XAC_NHAN'].includes(booking.status) || !slot || timeAt(booking.date, slot.start) - Date.now() < (admin ? 1 : 2 * 3600000) || !text(payload.reason)) fail('Đơn không còn trong thời hạn hủy.');
      booking.cancellationReason = text(payload.reason);
      booking.cancelledAt = new Date().toISOString();
    } else {
      if (!admin) fail('Chỉ quản trị viên được xử lý đơn.', 403);
      if (next === 'DA_XAC_NHAN' && booking.status !== 'CHO_XAC_NHAN') fail('Đơn không còn chờ xác nhận.');
      if (next === 'TU_CHOI' && (booking.status !== 'CHO_XAC_NHAN' || !text(payload.reason))) fail('Không thể từ chối đơn này.');
      if (next === 'TU_CHOI') booking.cancellationReason = text(payload.reason);
      if (next === 'HOAN_THANH' && (booking.status !== 'DA_XAC_NHAN' || booking.paymentStatus !== 'DA_THANH_TOAN' || !slot || timeAt(booking.date, slot.end) > Date.now())) fail('Đơn chưa đủ điều kiện hoàn thành.');
      if (!['DA_XAC_NHAN', 'TU_CHOI', 'HOAN_THANH'].includes(next)) fail('Trạng thái không hợp lệ.');
    }
    booking.status = next;
  } else if (type === 'booking.pay') {
    const booking = state.bookings.find(item => item.id === payload.id);
    if (!booking) fail('Không tìm thấy đơn.', 404);
    if (booking.paymentStatus === 'DA_THANH_TOAN' || ['DA_HUY', 'TU_CHOI'].includes(booking.status)) fail('Đơn không thể thanh toán.');
    if (payload.method === 'CASH') {
      if (!admin || booking.status !== 'DA_XAC_NHAN') fail('Chỉ quản trị viên được xác nhận tiền mặt cho đơn đã xác nhận.', 403);
    } else if (admin || booking.customerId !== own.id || booking.paymentMethod === 'CASH' || payload.method !== 'DEMO') fail('Bạn không có quyền ghi nhận thanh toán này.', 403);
    booking.paymentStatus = 'DA_THANH_TOAN';
    state.transactions.push({ id: `GD-${randomUUID()}`, bookingId: booking.id, amount: booking.total, method: payload.method === 'CASH' ? 'THANH_TOAN_TAI_SAN' : 'ONLINE_SIMULATION', status: 'DA_THANH_TOAN', paidAt: new Date().toISOString() });
  } else fail('Thao tác không được hỗ trợ.', 404);

  });
  const state = await readState();
  return visibleState(state.accounts.find(item => item.id === account.id));
}

export async function performAction(request, response) {
  const account = await requireAccount(request);
  const { type, payload = {} } = await readJson(request);
  sendJson(response, 200, await mutate(account, type, payload));
}
