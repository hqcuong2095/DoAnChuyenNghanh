import { fail, readJson, sendJson } from '../../utils/http.js';
import { changePassword, toggleAccountStatus, updateProfile } from '../auth/accountHandlers.js';
import { requireAccount } from '../auth/sessionService.js';
import { createBooking, payBooking, updateBookingStatus } from '../bookings/bookingHandlers.js';
import { deleteCourt, saveCourt, setCourtStatus } from '../courts/courtHandlers.js';
import { mutateState } from './stateService.js';
import { visibleState } from './visibleState.js';

const handlers = {
  'profile.update': updateProfile,
  'profile.password': changePassword,
  'admin.toggle': toggleAccountStatus,
  'court.save': saveCourt,
  'court.status': setCourtStatus,
  'court.delete': deleteCourt,
  'booking.create': createBooking,
  'booking.status': updateBookingStatus,
  'booking.pay': payBooking
};

export async function performAction(request, response) {
  const account = await requireAccount(request);
  const { type, payload = {} } = await readJson(request);
  const handler = handlers[type];
  if (!handler) fail('Thao tác không được hỗ trợ.', 404);

  await mutateState(state => {
    const own = state.accounts.find(item => item.id === account.id);
    if (!own || own.status !== 'HOAT_DONG') fail('Phiên đăng nhập không còn hợp lệ.', 401);
    handler({ state, own, admin: own.role === 'admin', payload });
  });
  sendJson(response, 200, await visibleState(account));
}
