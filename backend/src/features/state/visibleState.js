import { readState } from './stateService.js';
import { publicAccount } from '../auth/sessionService.js';

export async function visibleState(account) {
  const state = await readState();
  if (!state) return { account: null, accounts: [], courts: [], bookings: [], transactions: [], deletedCourtIds: [], revision: 0, updatedAt: null };
  const admin = account?.role === 'admin';
  return {
    account: publicAccount(account),
    revision: state.revision,
    updatedAt: state.updatedAt,
    accounts: admin ? state.accounts.map(publicAccount) : account ? [publicAccount(account)] : [],
    courts: state.courts,
    deletedCourtIds: admin ? state.deletedCourtIds : [],
    bookings: state.bookings.map(booking => admin || booking.customerId === account?.id
      ? booking
      : { id: booking.id, courtId: booking.courtId, date: booking.date, slotId: booking.slotId, status: booking.status }),
    transactions: admin ? state.transactions : account
      ? state.transactions.filter(item => state.bookings.some(booking => booking.id === item.bookingId && booking.customerId === account.id))
      : []
  };
}
