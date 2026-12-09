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
    { id: 'booking', icon: '+', label: 'Đặt sân' },
    { id: 'bookings', icon: '▤', label: 'Lịch sử đặt sân' },
    { section: 'Tài khoản' }
  ],
  admin: [
    { section: 'Quản trị cơ sở' },
    { id: 'dashboard', icon: '⌂', label: 'Trang chủ' },
    { id: 'search', icon: '⌕', label: 'Tìm sân & lịch trống' },
    { id: 'admin-orders', icon: '▤', label: 'Quản lý đơn đặt sân' },
    { id: 'admin-courts', icon: '◈', label: 'Sân, khung giờ & giá' },
    { id: 'admin-accounts', icon: '◉', label: 'Tài khoản & phân quyền' },
    { id: 'admin-reports', icon: '◒', label: 'Thống kê & báo cáo' },
    { section: 'Tài khoản' }
  ]
};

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
    sessionAccountId: null,
    page: 'dashboard',
    showAuth: false,
    authMode: 'login',
    search: { name: '', type: 'all', area: 'all', date: today },
    selectedCourtId: 'court-1',
    bookingDraft: { date: today, slotId: 'slot-1', paymentReady: false, contact: null },
    selectedBookingId: null,
    customerBookingFilter: 'all',
    orderFilter: 'all',
    report: { courtId: 'all', month: today.slice(0, 7), from: '', to: '' }
  };
}

export function loadInitialState() {
  return createInitialState();
}
