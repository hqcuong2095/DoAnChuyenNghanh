import { readState } from './stateService.js';
import { publicAccount } from '../auth/sessionService.js';
import { transaction } from '../../database/connection.js';

export async function visibleState(sessionAccount) {
  const state = await transaction(readState);
  if (!state) return { account: null, accounts: [], courts: [], bookings: [], transactions: [], deletedCourtIds: [], revision: 0, updatedAt: null };
  const account = state.accounts.find(item => item.id === sessionAccount?.id && item.status === 'HOAT_DONG');
  const admin = account?.role === 'admin';
  const privateBookingIds = new Set(account?.role === 'customer'
    ? state.bookings.filter(booking => booking.customerId === account.id).map(booking => booking.id)
    : []);
  return {
    account: publicAccount(account),
    revision: state.revision,
    updatedAt: state.updatedAt,
    accounts: admin ? state.accounts.map(publicAccount) : account ? [publicAccount(account)] : [],
    courts: state.courts,
    deletedCourtIds: admin ? state.deletedCourtIds : [],
    bookings: state.bookings.map(booking => admin || privateBookingIds.has(booking.id)
      ? booking
      : { id: booking.id, courtId: booking.courtId, date: booking.date, slotId: booking.slotId, status: booking.status }),
    transactions: admin ? state.transactions : state.transactions.filter(item => privateBookingIds.has(item.bookingId))
  };
}
