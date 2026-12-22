export function todayString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const roleMeta = {
  customer: { label: 'Khách hàng' },
  admin: { label: 'Quản trị viên' }
};

export const navByRole = {
  customer: [
    { section: 'Đặt sân' },
    { id: 'dashboard', icon: '⌂', label: 'Trang chủ' },
    { id: 'search', icon: '⌕', label: 'Tìm sân & lịch trống' },
    { id: 'booking', icon: '+', label: 'Tạo đơn đặt sân' },
    { id: 'bookings', icon: '▤', label: 'Lịch sử đặt sân' },
    { section: 'Tài khoản' }
  ],
  admin: [
    { section: 'Vận hành' },
    { id: 'dashboard', icon: 'grid', label: 'Tổng quan' },
    { id: 'admin-orders', icon: 'calendar', label: 'Đơn đặt sân' },
    { id: 'admin-courts', icon: 'football', label: 'Quản lý sân' },
    { id: 'search', icon: 'search', label: 'Tra cứu lịch trống' },
    { section: 'Quản lý' },
    { id: 'admin-accounts', icon: 'user', label: 'Tài khoản & phân quyền' },
    { id: 'admin-reports', icon: 'chart', label: 'Thống kê & báo cáo' }
  ]
};

export function createBookingDraft(date = todayString()) {
  return { date, slotId: null, paymentReady: false, contact: null };
}

export function createInitialState() {
  const today = todayString();
  return {
    accounts: [],
    courts: [],
    deletedCourtIds: [],
    bookings: [],
    transactions: [],
    serverRevision: 0,
    authenticated: false,
    sessionReady: false,
    sessionAccountId: null,
    page: 'dashboard',
    showAuth: false,
    authMode: 'login',
    search: { type: 'all', slotTime: '', date: today },
    selectedCourtId: null,
    bookingDraft: createBookingDraft(today),
    selectedBookingId: null,
    customerBookingFilter: 'all',
    orderFilter: 'all',
    report: { courtId: 'all', month: today.slice(0, 7) }
  };
}

export function loadInitialState() {
  return createInitialState();
}
