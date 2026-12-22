import { randomUUID } from 'node:crypto';
import { fail, text } from '../../utils/http.js';

export function saveCourt({ state, admin, payload }) {
  if (!admin) fail('Chỉ quản trị viên được sửa sân.', 403);
  const name = text(payload.name);
  const courtType = text(payload.type);
  const address = text(payload.address);
  const slots = payload.slots;
  if (!name || !courtType || !address || !Array.isArray(slots) || !slots.length) {
    fail('Thông tin sân không hợp lệ.');
  }

  const ordered = slots
    .map(slot => ({
      id: text(slot.id) || `slot-${randomUUID()}`,
      start: text(slot.start),
      end: text(slot.end),
      price: Number(slot.price)
    }))
    .sort((a, b) => a.start.localeCompare(b.start));

  const invalidSlot = ordered.some((slot, index) => (
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(slot.start)
    || !/^([01]\d|2[0-3]):[0-5]\d$/.test(slot.end)
    || slot.end <= slot.start
    || !Number.isInteger(slot.price)
    || slot.price < 0
    || (index && slot.start < ordered[index - 1].end)
  ));
  if (invalidSlot) fail('Khung giờ hoặc giá sân không hợp lệ.');
  if (new Set(ordered.map(slot => slot.id)).size !== ordered.length) fail('Mã khung giờ bị trùng.');

  const existing = payload.id ? state.courts.find(item => item.id === payload.id) : null;
  if (payload.id && !existing) fail('Không tìm thấy sân.', 404);
  if (existing) {
    const usedSlotIds = new Set(state.bookings.filter(item => item.courtId === existing.id).map(item => item.slotId));
    const newSlotsById = new Map(ordered.map(slot => [slot.id, slot]));
    for (const slotId of usedSlotIds) {
      const before = existing.slots.find(slot => slot.id === slotId);
      const after = newSlotsById.get(slotId);
      if (!after) fail('Không thể xóa khung giờ đã có lịch sử đặt sân.');
      if (before && (after.start !== before.start || after.end !== before.end)) {
        fail('Không thể đổi giờ của khung đã có lịch sử đặt sân.');
      }
    }
  }

  const court = {
    id: existing?.id || `court-${randomUUID()}`,
    name,
    type: courtType,
    address,
    status: ['ACTIVE', 'MAINTENANCE'].includes(payload.status) ? payload.status : existing?.status || 'ACTIVE',
    slots: ordered.map(slot => ({ ...slot, label: `${slot.start} – ${slot.end}` }))
  };
  state.courts = existing
    ? state.courts.map(item => item.id === existing.id ? court : item)
    : [...state.courts, court];
}

export function setCourtStatus({ state, admin, payload }) {
  if (!admin) fail('Bạn không có quyền đổi trạng thái sân này.', 403);
  const court = state.courts.find(item => item.id === payload.id);
  if (!court) fail('Không tìm thấy sân.', 404);
  const nextStatus = payload.status ?? (court.status === 'ACTIVE' ? 'MAINTENANCE' : 'ACTIVE');
  if (!['ACTIVE', 'MAINTENANCE'].includes(nextStatus)) fail('Trạng thái sân không hợp lệ.');
  court.status = nextStatus;
}

export function deleteCourt({ state, admin, payload }) {
  if (!admin) fail('Chỉ quản trị viên được xóa sân.', 403);
  if (!state.courts.some(item => item.id === payload.id)) fail('Không tìm thấy sân.', 404);
  if (state.bookings.some(item => item.courtId === payload.id)) fail('Sân đã có lịch sử đặt, không thể xóa.');
  state.courts = state.courts.filter(item => item.id !== payload.id);
  state.deletedCourtIds = [...new Set([...state.deletedCourtIds, payload.id])];
}
