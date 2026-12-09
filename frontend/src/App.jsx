import React from 'react';
import { BookingSummary, Modal, StatusBadge, Toast } from './components/common';
import { loadInitialState, todayString } from './store/data';
import { getBackendState, loginAccount, logoutAccount, performAction, registerAccount } from './services/api';
import { canCancel, canComplete, dateTime, formatDateTime, getSlotState, isActiveBooking, money, validForReport } from './utils';
import CourtSearch from './features/fields/CourtSearch';
import { BookingList, BookingPage } from './features/booking/BookingFeature';
import AdminAccounts from './features/admin/AdminAccounts';
import AdminReports from './features/admin/AdminReports';
import AuthModal from './features/auth/components/AuthModal';
import { PublicShell, AppShell } from './components/layout/PublicLayout';
import { HomePage, ProfilePage } from './pages';
import { SupportRequestModal, FormModal } from './components/common/WorkflowModals';
import { DemoQr } from './features/booking/DemoQr';
import { CourtEditorModal } from './features/admin/CourtEditorModal';
import { CourtDetail } from './features/fields/CourtDetail';
import Dashboard from './pages/Dashboard';
import CourtManagement from './features/admin/CourtManagement';
import Chatbot from './components/chatbot/Chatbot';

import { pageFromUrl, updateRoute } from './routes';
import ProtectedRoute, { protectedRedirect } from './routes/ProtectedRoute';
import { useToast } from './hooks/useToast';

export default function App() {
  const [state, setState] = React.useState(() => {
    const initial = loadInitialState();
    const routePage = pageFromUrl();
    return routePage ? { ...initial, page: routePage } : initial;
  });
  const [modal, setModal] = React.useState(null);
  const [qrBooking, setQrBooking] = React.useState(null);
  const [selectedCourtSlotId, setSelectedCourtSlotId] = React.useState(null);
  const { toast, notify } = useToast();
  const authEpochRef = React.useRef(0);
  const syncChannelRef = React.useRef(null);
  const account = state.accounts.find(item => item.id === state.sessionAccountId) || { id: null, name: '', role: 'customer' };
  const role = account.role;
  const applyRemote = remote => setState(previous => {
    const revision = Number(remote.revision || 0);
    if (revision < previous.serverRevision) return previous;
    const selectedCourt = remote.courts.find(court => court.id === previous.selectedCourtId)
      || remote.courts.find(court => court.status === 'ACTIVE') || remote.courts[0];
    const selectedSlot = selectedCourt?.slots.find(slot => slot.id === previous.bookingDraft.slotId)
      || selectedCourt?.slots[0];
    return { ...previous,
      accounts: remote.accounts, courts: remote.courts, deletedCourtIds: remote.deletedCourtIds,
      bookings: remote.bookings, transactions: remote.transactions,
      authenticated: Boolean(remote.account), sessionAccountId: remote.account?.id || null,
      selectedCourtId: selectedCourt?.id || null,
      bookingDraft: { ...previous.bookingDraft, slotId: selectedSlot?.id || null,
        paymentReady: previous.selectedCourtId === selectedCourt?.id && previous.bookingDraft.slotId === selectedSlot?.id
          ? previous.bookingDraft.paymentReady : false },
      serverRevision: revision
    };
  });
  const refreshBackend = async () => {
    const epoch = authEpochRef.current;
    const remote = await getBackendState();
    if (epoch === authEpochRef.current) applyRemote(remote);
  };
  const announceChange = () => syncChannelRef.current?.postMessage('changed');
  const runAction = async (type, payload, success) => {
    const epoch = authEpochRef.current;
    try {
      const remote = await performAction(type, payload);
      if (epoch !== authEpochRef.current) return false;
      applyRemote(remote);
      announceChange();
      success?.();
      return true;
    } catch (error) {
      notify(error.message, 'Không thể lưu thay đổi');
      if (error.status === 401 || error.status === 409) refreshBackend().then(() => {
        if (error.status === 401) updatePage('dashboard', { showAuth: true, authMode: 'login' }, 'replace');
      }).catch(() => {});
      return false;
    }
  };
  const isCustomerHome = state.authenticated && ((role === 'customer' && state.page === 'dashboard') || (role === 'admin' && state.page === 'customer-home'));
  React.useEffect(() => {
    if (isCustomerHome) window.scrollTo(0, 0);
  }, [isCustomerHome]);
  React.useEffect(() => {
    let active = true;
    const refresh = () => { if (active) refreshBackend().catch(() => {}); };
    refreshBackend().catch(() => { if (active) notify('Không kết nối được backend. Vui lòng khởi động server và tải lại trang.', 'Lỗi kết nối'); });
    const timer = window.setInterval(refresh, 15000);
    const onVisible = () => { if (document.visibilityState === 'visible') refresh(); };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', refresh);
    const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('sanvip-data') : null;
    syncChannelRef.current = channel;
    if (channel) channel.onmessage = refresh;
    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', refresh);
      channel?.close();
      if (syncChannelRef.current === channel) syncChannelRef.current = null;
    };
  }, []);
  React.useEffect(() => {
    const handlePopState = () => {
      setState(previous => ({ ...previous, page: pageFromUrl() || 'dashboard', showAuth: false }));
      setModal(null);
      setSelectedCourtSlotId(null);
    };
    window.addEventListener('popstate', handlePopState);
    if (!pageFromUrl() && state.page !== 'dashboard') updateRoute(state.page, 'replace');
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);
  const update = changes => setState(previous => ({ ...previous, ...changes }));

  const courtById = id => state.courts.find(court => court.id === id);
  const slotByBooking = booking => courtById(booking.courtId)?.slots.find(slot => slot.id === booking.slotId);
  const customerBookings = state.bookings.filter(booking => booking.customerId === account.id);
  const notificationItems = React.useMemo(() => {
    if (role === 'admin') {
      const pendingOrders = state.bookings.filter(booking => booking.status === 'CHO_XAC_NHAN').map(booking => ({
        id: `admin-order-${booking.id}`,
        title: `Đơn ${booking.id} đang chờ xác nhận`,
        detail: 'Mở quản lý đơn để kiểm tra và xử lý.',
        icon: '!',
        tone: 'warning',
        page: 'admin-orders'
      }));
      const pendingPayments = state.transactions.filter(transaction => transaction.status === 'CHO_XAC_NHAN').map(transaction => ({
        id: `admin-payment-${transaction.id}`,
        title: `Thanh toán đơn ${transaction.bookingId} đang chờ xác nhận`,
        detail: 'Kiểm tra thông tin thanh toán của khách hàng.',
        icon: '₫',
        tone: 'success',
        page: 'admin-orders'
      }));
      return [...pendingOrders, ...pendingPayments].slice(0, 8);
    }

    const mine = state.bookings.filter(booking => booking.customerId === account.id);
    const statusNotifications = mine.filter(booking => ['DA_XAC_NHAN', 'TU_CHOI', 'DA_HUY'].includes(booking.status)).map(booking => ({
      id: `customer-status-${booking.id}-${booking.status}`,
      title: booking.status === 'DA_XAC_NHAN' ? `Đơn ${booking.id} đã được xác nhận` : booking.status === 'TU_CHOI' ? `Đơn ${booking.id} đã bị từ chối` : `Đơn ${booking.id} đã được hủy`,
      detail: 'Nhấn để xem chi tiết đơn đặt sân.',
      icon: booking.status === 'DA_XAC_NHAN' ? '✓' : '!',
      tone: booking.status === 'DA_XAC_NHAN' ? 'success' : 'warning',
      page: 'bookings'
    }));
    const unpaidNotifications = mine.filter(booking => booking.paymentStatus !== 'DA_THANH_TOAN' && !['DA_HUY', 'TU_CHOI'].includes(booking.status)).map(booking => ({
      id: `customer-payment-${booking.id}`,
      title: `Đơn ${booking.id} chưa thanh toán`,
      detail: booking.paymentMethod === 'CASH' ? 'Thanh toán tại sân khi đến chơi.' : 'Thanh toán mô phỏng để hoàn tất yêu cầu đặt sân.',
      icon: '₫',
      tone: 'warning',
      page: 'bookings'
    }));
    return [...statusNotifications, ...unpaidNotifications].slice(0, 8);
  }, [role, account.id, state.bookings, state.transactions]);

  const updatePage = (page, changes = {}, mode = 'push') => {
    updateRoute(page, mode);
    update({ ...changes, page });
  };
  React.useEffect(() => {
    if (state.page === 'payments') updatePage(role === 'admin' ? 'admin-orders' : 'bookings', {}, 'replace');
  }, [state.page, role]);
  React.useEffect(() => {
    const redirect = protectedRedirect(state.page, role, state.authenticated);
    if (redirect) updatePage(redirect, {}, 'replace');
  }, [state.page, role, state.authenticated]);
  const navigate = page => { updatePage(page); refreshBackend().catch(() => {}); };
  const openAuth = mode => update({ showAuth: true, authMode: mode });
  const openCourtDetail = court => { setSelectedCourtSlotId(null); setModal({ type: 'court', court }); };
  const handleLogin = async form => {
    const epoch = ++authEpochRef.current;
    try {
      const remote = await loginAccount({ identity: form.identity, password: form.password });
      if (epoch !== authEpochRef.current) return;
      applyRemote(remote);
      announceChange();
      updatePage('dashboard', { showAuth: false }, 'replace');
      notify('Bạn đã đăng nhập vào hệ thống.', 'Đăng nhập thành công');
    } catch (error) { notify(error.message, 'Đăng nhập thất bại'); }
  };
  const handleRegister = async form => {
    const epoch = ++authEpochRef.current;
    try {
      const remote = await registerAccount(form);
      if (epoch !== authEpochRef.current) return;
      applyRemote(remote);
      announceChange();
      updatePage('dashboard', { showAuth: false }, 'replace');
      notify('Tài khoản khách hàng đã được tạo.', 'Đăng ký thành công');
    } catch (error) { notify(error.message, 'Không thể đăng ký'); }
  };
  const handleSelectSlot = (court, slot, date) => {
    if (role === 'admin' && state.page === 'customer-home') return notify('Đây là chế độ xem trước trang khách hàng.', 'Chế độ xem trước');
    if (!state.authenticated) { openAuth('login'); return notify('Bạn có thể xem lịch trống công khai; hãy đăng nhập để tạo đơn.', 'Cần đăng nhập để đặt sân'); }
    updatePage('booking', { selectedCourtId: court.id, bookingDraft: { date, slotId: slot.id } });
  };
  const createBooking = async (contact) => {
    const court = courtById(state.selectedCourtId);
    const slot = court?.slots.find(item => item.id === state.bookingDraft.slotId);
    if (!court || court.status !== 'ACTIVE') return notify('Sân đang bảo trì, không thể tạo đơn mới.', 'Không thể đặt sân');
    if (!state.bookingDraft.date || !slot) return notify('Vui lòng chọn ngày và khung giờ sử dụng.', 'Thiếu thông tin');
    const now = new Date();
    const today = todayString(now);
    if (state.bookingDraft.date < today) return notify('Không thể đặt sân ở ngày đã qua.', 'Ngày sử dụng không hợp lệ');
    if (state.bookingDraft.date === today && now >= dateTime(state.bookingDraft.date, slot.start)) return notify('Khung giờ này đã bắt đầu hoặc đã kết thúc.', 'Khung giờ không hợp lệ');
    if (getSlotState({ bookings: state.bookings, courtId: court.id, date: state.bookingDraft.date, slotId: slot.id }) !== 'free') return notify('Khung giờ vừa được đặt hoặc không còn trống.', 'Lịch đã thay đổi');
    if (!state.bookingDraft.paymentReady) {
      update({ bookingDraft: { ...state.bookingDraft, paymentReady: true, contact } });
      return notify(state.bookingDraft.paymentMethod === 'CASH' ? 'Thông tin hợp lệ. Hãy gửi đơn; quản trị viên sẽ xác nhận thanh toán tại sân.' : 'Thông tin hợp lệ. Mã QR chỉ là minh họa; hãy xác nhận thanh toán mô phỏng để gửi đơn.', 'Đã xác nhận thông tin');
    }
    const paymentMethod = state.bookingDraft.paymentMethod || 'MOMO';
    const paidOnline = paymentMethod !== 'CASH';
    await runAction('booking.create', { courtId: court.id, slotId: slot.id, date: state.bookingDraft.date, paymentMethod, contact }, () => {
      updatePage('bookings', { bookingDraft: { ...state.bookingDraft, paymentReady: false, contact: null } });
      notify(paidOnline ? 'Đơn đã ghi nhận thanh toán mô phỏng và gửi đến quản trị viên.' : 'Đơn đã gửi đến quản trị viên. Bạn thanh toán tại sân khi đến chơi.', 'Đã tạo đơn');
    });
  };
  const addTransaction = (booking, method) => {
    if (!booking || booking.paymentStatus === 'DA_THANH_TOAN' || ['DA_HUY', 'TU_CHOI'].includes(booking.status)) return notify('Đơn đã thanh toán hoặc không còn hợp lệ.', 'Không thể thanh toán');
    if (role !== 'admin' || booking.status !== 'DA_XAC_NHAN') return notify('Chỉ quản trị viên được xác nhận thanh toán cho đơn đã xác nhận.', 'Không thể thanh toán');
    runAction('booking.pay', { id: booking.id, method: 'CASH' }, () => notify(`Đơn ${booking.id} đã thanh toán đủ ${money(booking.total)}.`, 'Thanh toán thành công'));
  };
  const openPaymentQr = booking => setQrBooking(booking);
  const confirmQrPayment = () => {
    if (!qrBooking) return;
    runAction('booking.pay', { id: qrBooking.id, method: 'DEMO' }, () => {
      setQrBooking(null);
      notify(`Đơn ${qrBooking.id} đã ghi nhận thanh toán mô phỏng ${money(qrBooking.total)}.`, 'Đã cập nhật đơn');
    });
  };
  const updateBooking = (booking, changes, message, title = 'Đã cập nhật đơn') => runAction('booking.status', { id: booking.id, status: changes.status, reason: changes.cancellationReason }, () => { update({ selectedBookingId: null }); setModal(null); notify(message, title); });
  const cancelBooking = booking => { const court = courtById(booking.courtId); const slot = slotByBooking(booking); if (!canCancel(booking, role, court, slot)) return notify('Đơn không còn trong thời hạn hủy hoặc đã kết thúc.', 'Không thể hủy đơn'); setModal({ type: 'form', formType: 'cancel-booking', booking }); };
  const rejectBooking = booking => setModal({ type: 'form', formType: 'reject-booking', booking });
  const completeBooking = booking => { if (!canComplete(booking, courtById(booking.courtId), slotByBooking(booking))) return notify('Chỉ được hoàn thành sau giờ kết thúc và khi đã thanh toán đủ.', 'Chưa đủ điều kiện'); updateBooking(booking, { status: 'HOAN_THANH' }, `Đơn ${booking.id} đã chuyển sang Hoàn thành.`); };

  const buildReport = () => {
    const filter = state.report;
    const inRange = booking => filter.from || filter.to ? (!filter.from || booking.date >= filter.from) && (!filter.to || booking.date <= filter.to) : (!filter.month || booking.date.startsWith(filter.month));
    const valid = state.bookings.filter(booking => validForReport(booking) && inRange(booking) && (!filter.courtId || filter.courtId === 'all' || booking.courtId === filter.courtId));
    const paid = booking => state.transactions.find(transaction => transaction.bookingId === booking.id && transaction.status === 'DA_THANH_TOAN');
    const rows = state.courts.filter(court => filter.courtId === 'all' || court.id === filter.courtId).map(court => { const items = valid.filter(booking => booking.courtId === court.id); return { courtId: court.id, name: court.name, bookingCount: items.length, paidOrders: items.filter(item => paid(item)).length, revenue: items.reduce((sum, item) => sum + (paid(item)?.amount || 0), 0) }; });
    return { ...filter, rows, bookingCount: valid.length, paidOrders: valid.filter(item => paid(item)).length, revenue: valid.reduce((sum, item) => sum + (paid(item)?.amount || 0), 0), label: filter.from || filter.to ? `${filter.from || '…'} – ${filter.to || '…'}` : filter.month || 'Tất cả thời gian' };
  };

  const saveProfile = form => {
    const email = form.email?.trim().toLowerCase() || null;
    if (!form.name?.trim() || !form.phone?.trim()) return notify('Họ tên và số điện thoại không được để trống.', 'Dữ liệu chưa hợp lệ');
    if (email && state.accounts.some(item => item.id !== account.id && item.email?.toLowerCase() === email)) return notify('Email này đã được sử dụng bởi tài khoản khác.', 'Không thể lưu thông tin');
    runAction('profile.update', { name: form.name.trim(), phone: form.phone.trim(), email }, () => notify('Thông tin cá nhân đã được cập nhật.', 'Đã lưu thông tin'));
  };
  const submitSupportRequest = form => { if (!form.subject.trim() || !form.message.trim()) return notify('Vui lòng nhập chủ đề và nội dung yêu cầu.', 'Thiếu thông tin'); setModal(null); notify('Yêu cầu hỗ trợ đã được gửi.', 'Đã gửi yêu cầu'); };
  const submitFormModal = values => {
    const formType = modal?.formType;
    if (formType === 'password') {
      if (!values.newPassword || values.newPassword.length < 8) return notify('Mật khẩu mới cần tối thiểu 8 ký tự.', 'Mật khẩu chưa hợp lệ');
      return runAction('profile.password', values, () => { setModal(null); notify('Mật khẩu đã được cập nhật.', 'Đổi mật khẩu thành công'); });
    }
    if (formType === 'cancel-booking' || formType === 'reject-booking') {
      const reason = values.reason?.trim();
      if (!reason) return notify('Vui lòng nhập lý do để tiếp tục.', 'Thiếu thông tin');
      const booking = modal.booking;
      const rejected = formType === 'reject-booking';
      return updateBooking(booking, { status: rejected ? 'TU_CHOI' : 'DA_HUY', cancellationReason: reason, ...(rejected ? {} : { cancelledAt: new Date().toISOString() }) }, rejected ? `Đơn ${booking.id} đã bị từ chối.` : `Đơn ${booking.id} đã hủy, khung giờ được giải phóng.`, rejected ? 'Đã từ chối đơn' : 'Đã hủy lịch');
    }
    if (formType === 'create-admin') {
      const name = values.name?.trim();
      const username = values.username?.trim();
      const email = values.email?.trim();
      const phone = values.phone?.trim();
      if (!name || !username || !email || !phone) return notify('Vui lòng nhập đủ thông tin quản trị viên.', 'Dữ liệu chưa hợp lệ');
      if (state.accounts.some(item => item.username.toLowerCase() === username.toLowerCase() || item.email.toLowerCase() === email.toLowerCase())) return notify('Tên đăng nhập hoặc email đã tồn tại.', 'Không thể tạo tài khoản');
      return runAction('admin.create', { name, username, email, phone, password: values.password }, () => { setModal(null); notify('Tài khoản quản trị viên đã được tạo.', 'Đã tạo tài khoản'); });
    }
    if (formType === 'edit-court') {
      const name = values.name?.trim();
      const type = values.type?.trim();
      const address = values.address?.trim();
      if (!name || !type || !address) return notify('Vui lòng nhập đủ thông tin sân.', 'Dữ liệu chưa hợp lệ');
      return runAction('court.save', { ...modal.court, name, type, address }, () => { setModal(null); notify('Thông tin sân đã được cập nhật.', 'Đã lưu danh mục'); });
    }
    if (formType === 'add-court') {
      const name = values.name?.trim();
      const type = values.type?.trim();
      const address = values.address?.trim();
      if (!name || !type || !address) return notify('Vui lòng nhập đủ thông tin sân.', 'Dữ liệu chưa hợp lệ');
      return runAction('court.save', { name, type, address, status: 'ACTIVE', slots: [{ start: '18:00', end: '19:00', price: 200000 }] }, () => { setModal(null); notify('Sân mới đã được thêm.', 'Đã lưu danh mục'); });
    }
  };
  const submitCourtEditor = values => {
    const name = values.name?.trim();
    const type = values.type?.trim();
    const address = values.address?.trim();
    if (!name || !type || !address) return notify('Vui lòng nhập đủ tên sân, loại sân và địa chỉ.', 'Dữ liệu chưa hợp lệ');
    if (!values.slots?.length) return notify('Sân cần có ít nhất một khung giờ.', 'Thiếu khung giờ');
    const toMinutes = value => { const [hours, minutes] = String(value).split(':').map(Number); return hours * 60 + minutes; };
    const slots = values.slots.map((slot, index) => ({ ...slot, start: slot.start, end: slot.end, price: Number(slot.price), label: `${slot.start} – ${slot.end}`, id: slot.id || `slot-${Date.now()}-${index}` }));
    if (slots.some(slot => !slot.start || !slot.end || !Number.isFinite(slot.price) || slot.price < 0 || toMinutes(slot.end) <= toMinutes(slot.start))) return notify('Kiểm tra lại giờ bắt đầu, giờ kết thúc và giá thuê.', 'Khung giờ chưa hợp lệ');
    const ordered = [...slots].sort((first, second) => toMinutes(first.start) - toMinutes(second.start));
    if (ordered.some((slot, index) => index > 0 && toMinutes(slot.start) < toMinutes(ordered[index - 1].end))) return notify('Các khung giờ không được chồng lấn lên nhau.', 'Khung giờ chưa hợp lệ');
    if (modal.court && state.bookings.some(booking => booking.courtId === modal.court.id && !slots.some(slot => slot.id === booking.slotId))) return notify('Không thể xóa khung giờ đã có lịch sử đặt sân.', 'Khung giờ đang được sử dụng');
    const nextCourt = { ...(modal.court ? { id: modal.court.id } : {}), name, type, address, status: values.status || 'ACTIVE', slots };
    runAction('court.save', nextCourt, () => { setModal(null); notify(modal.court ? `Đã cập nhật sân ${name}.` : `Đã thêm sân ${name}.`, modal.court ? 'Đã lưu thông tin sân' : 'Đã thêm sân'); });
  };
  const changePassword = () => setModal({ type: 'form', formType: 'password' });
  const toggleAccount = target => runAction('admin.toggle', { id: target.id }, () => notify(`Tài khoản ${target.name} đã được cập nhật.`, 'Đã cập nhật tài khoản'));
  const deleteCustomerAccount = target => {
    if (target.role !== 'customer') return;
    if (!window.confirm(`Xóa tài khoản khách hàng ${target.name}? Các đơn đặt sân và giao dịch của tài khoản này cũng sẽ bị xóa.`)) return;
    runAction('admin.customer.delete', { id: target.id }, () => notify(`Đã xóa tài khoản khách hàng ${target.name} cùng dữ liệu liên quan.`, 'Đã xóa tài khoản'));
  };
  const createAdmin = () => setModal({ type: 'form', formType: 'create-admin' });
  const editCourt = court => setModal({ type: 'court-editor', court });
  const addCourt = () => setModal({ type: 'court-editor' });
  const deleteCourt = court => {
    if (state.bookings.some(booking => booking.courtId === court.id)) return notify('Không thể xóa sân đã có lịch sử đặt. Hãy chuyển sân sang bảo trì.', 'Không thể xóa sân');
    setModal({ type: 'delete-court', court });
  };
  const confirmDeleteCourt = () => {
    const court = modal?.court;
    if (!court) return;
    runAction('court.delete', { id: court.id }, () => { setModal(null); notify(`Đã xóa sân ${court.name}.`, 'Đã xóa sân'); });
  };

  const openBooking = booking => setModal({ type: 'booking', booking });
  const handleLogout = async () => {
    const epoch = ++authEpochRef.current;
    try {
      await logoutAccount();
      const remote = await getBackendState();
      if (epoch !== authEpochRef.current) return;
      applyRemote(remote);
      announceChange();
      updatePage('dashboard', { showAuth: false }, 'replace');
    } catch (error) { notify(error.message, 'Không thể đăng xuất'); }
  };
  const renderPage = () => {
    if (isCustomerHome) {
      return <HomePage courts={state.courts} bookings={state.bookings} date={state.search.date}
        onAuth={() => openAuth('login')}
        onSearch={() => navigate('search')} onViewBookings={() => navigate(role === 'admin' ? 'admin-orders' : 'bookings')} onViewCourt={openCourtDetail} />;
    }
    if (state.page === 'dashboard') return <Dashboard {...{ role, account, bookings: state.bookings, courts: state.courts, transactions: state.transactions, onNavigate: navigate }} />;
    if (state.page === 'search') return <CourtSearch courts={state.courts} bookings={state.bookings} search={state.search} onSearchChange={changes => update({ search: { ...state.search, ...changes } })} onApply={() => notify('Đã cập nhật danh sách sân và khung giờ trống.', 'Đã áp dụng bộ lọc')} onSelectSlot={handleSelectSlot} onViewCourt={openCourtDetail} onBack={() => navigate('dashboard')} />;
    if (state.page === 'booking') return <BookingPage account={account} court={courtById(state.selectedCourtId)} draft={state.bookingDraft} onChange={changes => update({ bookingDraft: { ...state.bookingDraft, ...changes, paymentReady: false } })} onCreate={createBooking} onBack={() => navigate('search')} />;
    if (state.page === 'bookings') return <BookingList bookings={customerBookings} courts={state.courts} filter={state.customerBookingFilter} onFilter={value => value === 'go-search' ? navigate('search') : update({ customerBookingFilter: value })} onView={openBooking} onCancel={cancelBooking} onConfirm={() => {}} onReject={() => {}} onComplete={completeBooking} />;
    if (state.page === 'profile') return <ProfilePage account={account} onSave={saveProfile} onPassword={changePassword} />;
    if (state.page === 'admin-orders') return <BookingList admin bookings={state.bookings} courts={state.courts} filter={state.orderFilter} onFilter={value => update({ orderFilter: value })} onView={openBooking} onCancel={cancelBooking} onConfirm={booking => updateBooking(booking, { status: 'DA_XAC_NHAN' }, `Đơn ${booking.id} đã được xác nhận.`)} onReject={rejectBooking} onComplete={completeBooking} onPayOnsite={booking => addTransaction(booking, 'THANH_TOAN_TAI_SAN')} />;
    if (state.page === 'admin-courts') return <CourtManagement courts={state.courts} onAdd={addCourt} onEdit={editCourt} onDelete={deleteCourt} onToggle={court => runAction('court.status', { id: court.id })} onView={openCourtDetail} />;
    if (state.page === 'admin-accounts') return <AdminAccounts accounts={state.accounts} onCreate={createAdmin} onToggle={toggleAccount} onDelete={deleteCustomerAccount} />;
    if (state.page === 'admin-reports') return <AdminReports report={buildReport()} courts={state.courts} onChange={changes => update({ report: { ...state.report, ...changes } })} onApply={() => notify('Đã cập nhật báo cáo theo điều kiện lọc.', 'Đã lọc báo cáo')} onReset={() => { update({ report: { courtId: 'all', month: todayString().slice(0, 7), from: '', to: '' } }); notify('Bộ lọc báo cáo đã được đưa về mặc định.', 'Đã đặt lại bộ lọc'); }} />;
    return <Dashboard {...{ role, account, bookings: state.bookings, courts: state.courts, transactions: state.transactions, onNavigate: navigate }} />;
  };

  const selectedCourtSlot = modal?.type === 'court' ? modal.court.slots.find(slot => slot.id === selectedCourtSlotId && getSlotState({ bookings: state.bookings, courtId: modal.court.id, date: state.search.date, slotId: slot.id }) === 'free') : null;
  const formModalConfig = modal?.type === 'form' ? (
    modal.formType === 'password' ? {
      title: 'Đổi mật khẩu', description: 'Nhập mật khẩu hiện tại và mật khẩu mới của bạn.', submitLabel: 'Cập nhật mật khẩu', initialValues: { currentPassword: '', newPassword: '' },
      fields: [{ name: 'currentPassword', label: 'Mật khẩu hiện tại', type: 'password', autoFocus: true }, { name: 'newPassword', label: 'Mật khẩu mới', type: 'password', placeholder: 'Tối thiểu 8 ký tự' }]
    } : modal.formType === 'cancel-booking' ? {
      title: 'Hủy lịch đặt sân', description: 'Lý do sẽ được lưu cùng đơn để bạn và quản trị viên dễ theo dõi.', submitLabel: 'Xác nhận hủy lịch', initialValues: { reason: '' },
      fields: [{ name: 'reason', label: 'Lý do hủy', multiline: true, rows: 4, placeholder: 'Nhập lý do hủy lịch', autoFocus: true }]
    } : modal.formType === 'reject-booking' ? {
      title: 'Từ chối đơn đặt sân', description: 'Vui lòng ghi rõ lý do để khách hàng nắm được thông tin.', submitLabel: 'Từ chối đơn', initialValues: { reason: '' },
      fields: [{ name: 'reason', label: 'Lý do từ chối', multiline: true, rows: 4, placeholder: 'Nhập lý do từ chối đơn', autoFocus: true }]
    } : modal.formType === 'create-admin' ? {
      title: 'Tạo tài khoản quản trị viên', description: 'Đặt mật khẩu riêng cho quản trị viên mới (tối thiểu 8 ký tự).', submitLabel: 'Tạo tài khoản', initialValues: { name: '', username: '', email: '', phone: '', password: '' },
      fields: [{ name: 'name', label: 'Họ và tên', autoFocus: true }, { name: 'username', label: 'Tên đăng nhập' }, { name: 'email', label: 'Email', type: 'email' }, { name: 'phone', label: 'Số điện thoại' }, { name: 'password', label: 'Mật khẩu', type: 'password' }]
    } : modal.formType === 'edit-court' ? {
      title: 'Sửa thông tin sân', description: 'Cập nhật tên, loại sân và địa chỉ hiển thị trong danh mục.', submitLabel: 'Lưu thay đổi', initialValues: { name: modal.court.name, type: modal.court.type, address: modal.court.address },
      fields: [{ name: 'name', label: 'Tên sân', autoFocus: true }, { name: 'type', label: 'Loại sân' }, { name: 'address', label: 'Địa chỉ' }]
    } : modal.formType === 'add-court' ? {
      title: 'Thêm sân mới', description: 'Nhập thông tin cơ bản để tạo sân trong danh mục.', submitLabel: 'Thêm sân', initialValues: { name: '', type: '', address: '' },
      fields: [{ name: 'name', label: 'Tên sân', autoFocus: true }, { name: 'type', label: 'Loại sân', placeholder: 'Ví dụ: Cầu lông trong nhà' }, { name: 'address', label: 'Địa chỉ' }]
    } : null
  ) : null;

  const modalContent = formModalConfig
    ? <FormModal {...formModalConfig} onClose={() => setModal(null)} onSubmit={submitFormModal} />
    : modal?.type === 'court-editor'
      ? <CourtEditorModal court={modal.court} onClose={() => setModal(null)} onSubmit={submitCourtEditor} />
      : modal?.type === 'delete-court'
        ? <Modal title="Xóa sân khỏi danh mục" onClose={() => setModal(null)} actions={<><button className="btn btn-outline" onClick={() => setModal(null)}>Hủy</button><button className="btn btn-danger" onClick={confirmDeleteCourt}>Xóa sân</button></>}>
          <div className="delete-confirmation"><span className="delete-confirmation-icon">!</span><strong>Bạn có chắc muốn xóa {modal.court.name}?</strong><p>Sân sẽ bị xóa khỏi danh sách sân. Chỉ những sân chưa có lịch sử đặt mới được xóa.</p></div>
        </Modal>
        : modal?.type === 'support'
          ? <SupportRequestModal onClose={() => setModal(null)} onSubmit={submitSupportRequest} />
          : modal?.type === 'booking'
            ? (() => {
              const booking = state.bookings.find(item => item.id === modal.booking.id) || modal.booking;
              const court = courtById(booking.courtId);
              const slot = slotByBooking(booking);
              const payment = state.transactions.find(item => item.bookingId === booking.id);
              const paymentTime = payment?.paidAt || payment?.createdAt;
              const paymentLabel = payment?.status === 'DA_THANH_TOAN' ? 'Thanh toán lúc' : 'Đã gửi lúc';
              return <Modal title={`Chi tiết đơn ${booking.id}`} onClose={() => setModal(null)} actions={<>
                <button className="btn btn-outline" onClick={() => setModal(null)}>Đóng</button>
                {role === 'customer' && !payment && booking.paymentMethod !== 'CASH' && !['DA_HUY', 'TU_CHOI'].includes(booking.status) && <button className="btn btn-primary" onClick={() => openPaymentQr(booking)}>Thanh toán 100%</button>}
                {role === 'admin' && booking.status === 'CHO_XAC_NHAN' && <><button className="btn btn-danger" onClick={() => rejectBooking(booking)}>Từ chối</button><button className="btn btn-primary" onClick={() => updateBooking(booking, { status: 'DA_XAC_NHAN' }, `Đơn ${booking.id} đã được xác nhận.`)}>Xác nhận đơn</button></>}
                {canCancel(booking, role, court, slot) && <button className="btn btn-danger" onClick={() => cancelBooking(booking)}>Hủy lịch</button>}
              </>}>
                <BookingSummary booking={booking} court={court} slot={slot} />
                <div style={{ marginTop: 14 }}><StatusBadge status={booking.status} /> {payment && <span className="field-help">{paymentTime ? `${paymentLabel} ${formatDateTime(paymentTime)}` : 'Đang chờ xác nhận thanh toán'}</span>}</div>
              </Modal>;
            })()
            : modal?.type === 'court'
              ? <Modal wide title={modal.court.name} onClose={() => { setModal(null); setSelectedCourtSlotId(null); }} actions={<><button className="btn btn-outline" onClick={() => { setModal(null); setSelectedCourtSlotId(null); }}>Đã hiểu</button><button className="btn btn-primary" disabled={!selectedCourtSlot} onClick={() => { const slot = selectedCourtSlot; setModal(null); setSelectedCourtSlotId(null); if (slot) handleSelectSlot(modal.court, slot, state.search.date); }}>Đặt sân <span aria-hidden="true">→</span></button></>}>
                <CourtDetail court={modal.court} date={state.search.date} bookings={state.bookings} selectedSlotId={selectedCourtSlotId} onSelectSlot={setSelectedCourtSlotId} />
              </Modal>
              : null;

  const body = state.authenticated ? <AppShell {...{ state, account, role, fullWidth: isCustomerHome, notifications: notificationItems, onNavigate: navigate, onSupport: () => setModal({ type: 'support' }), onLogout: handleLogout }}><ProtectedRoute page={state.page} role={role} authenticated={state.authenticated} fallback={<Dashboard {...{ role, account, bookings: state.bookings, courts: state.courts, transactions: state.transactions, onNavigate: navigate }} />}>{renderPage()}</ProtectedRoute></AppShell> : <PublicShell showFooter={state.page === 'public-search'} onHome={() => updatePage('dashboard')} onSearch={() => updatePage('public-search')} onLogin={() => openAuth('login')} onRegister={() => openAuth('register')}>{state.page === 'public-search' ? <div className="public-page-content"><CourtSearch publicMode courts={state.courts} bookings={state.bookings} search={state.search} onSearchChange={changes => update({ search: { ...state.search, ...changes } })} onApply={() => notify('Đã cập nhật danh sách sân và khung giờ trống.', 'Đã áp dụng bộ lọc')} onSelectSlot={handleSelectSlot} onViewCourt={openCourtDetail} onBack={() => updatePage('dashboard')} /></div> : <HomePage courts={state.courts} bookings={state.bookings} date={state.search.date} onSearch={() => updatePage('public-search')} onAuth={() => openAuth('login')} onViewCourt={openCourtDetail} />}</PublicShell>;

  return <>{body}
    {state.showAuth && <AuthModal mode={state.authMode} onModeChange={authMode => update({ authMode })} onClose={() => update({ showAuth: false })} onLogin={handleLogin} onRegister={handleRegister} />}
    {modalContent}
    {qrBooking && <Modal title={qrBooking.paymentMethod === 'BANK_TRANSFER' ? 'QR ngân hàng mô phỏng' : 'MoMo mô phỏng'} onClose={() => setQrBooking(null)} actions={<><button className="btn btn-outline" onClick={() => setQrBooking(null)}>Để sau</button><button className="btn btn-primary" onClick={confirmQrPayment}>Xác nhận mô phỏng</button></>}>
      <div className="qr-payment"><span className="status status-pending">Mô phỏng</span><DemoQr value={qrBooking.id} /><strong>{money(qrBooking.total)}</strong><span>Đơn {qrBooking.id}</span><p>Quét mã bằng ứng dụng {qrBooking.paymentMethod === 'BANK_TRANSFER' ? 'ngân hàng' : 'MoMo'}. Đây là mã minh họa, chưa kết nối thanh toán thật.</p></div>
    </Modal>}
    <Chatbot courts={state.courts} bookings={state.bookings} account={account} authenticated={state.authenticated} onNavigate={navigate} />
    <Toast toast={toast} />
  </>;
}
