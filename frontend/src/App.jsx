import React from 'react';
import { BookingSummary, Modal, PaymentBadge, Toast } from './components/common';
import { createBookingDraft, loadInitialState, todayString } from './store/data';
import { getBackendState, loginAccount, logoutAccount, performAction, registerAccount } from './services/api';
import { canCancel, canComplete, canRecordCashPayment, dateTime, formatDateTime, getAvailableCourtSlots, getSlotState, money } from './utils';
import CourtSearch from './features/courts/CourtSearch';
import { BookingList, BookingPage } from './features/bookings/BookingFeature';
import AdminAccounts from './features/admin/AdminAccounts';
import AdminReports from './features/admin/AdminReports';
import AuthModal from './features/auth/AuthModal';
import { PublicShell, AppShell } from './components/layout/AppLayout';
import { HomePage, ProfilePage } from './pages';
import { FormModal } from './components/common/WorkflowModals';
import { DemoQr } from './features/bookings/DemoQr';
import { CourtEditorModal } from './features/admin/CourtEditorModal';
import { CourtDetail } from './features/courts/CourtDetail';
import Dashboard from './pages/Dashboard';
import CourtManagement from './features/admin/CourtManagement';
import Chatbot from './features/chatbot/Chatbot';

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
  const managesCourts = role === 'admin';
  const applyRemote = remote => setState(previous => {
    const revision = Number(remote.revision || 0);
    if (revision < previous.serverRevision) return previous;
    const sessionAccountId = remote.account?.id || null;
    const accountChanged = sessionAccountId !== previous.sessionAccountId;
    const draft = accountChanged ? createBookingDraft(previous.search.date) : previous.bookingDraft;
    const selectedCourt = !accountChanged && remote.courts.find(court => court.id === previous.selectedCourtId && court.status === 'ACTIVE');
    const selectedSlot = selectedCourt?.slots?.find(slot => slot.id === draft.slotId);
    return { ...previous,
      accounts: remote.accounts, courts: remote.courts, deletedCourtIds: remote.deletedCourtIds,
      bookings: remote.bookings, transactions: remote.transactions,
      authenticated: Boolean(remote.account), sessionAccountId, sessionReady: true,
      selectedCourtId: selectedCourt?.id || null,
      bookingDraft: { ...draft, slotId: selectedSlot?.id || null, paymentReady: Boolean(selectedSlot && draft.paymentReady) },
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
      if ([401, 403, 409].includes(error.status)) refreshBackend().then(() => {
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
  const updatePage = (page, changes = {}, mode = 'push') => {
    updateRoute(page, mode);
    update({ ...changes, page });
  };
  React.useEffect(() => {
    if (!state.sessionReady) return;
    const redirect = protectedRedirect(state.page, role, state.authenticated);
    if (redirect) updatePage(redirect, {}, 'replace');
  }, [state.page, role, state.authenticated, state.sessionReady]);
  React.useEffect(() => {
    if (state.authenticated) return;
    setModal(previous => previous?.type === 'court' ? previous : null);
    setQrBooking(null);
    setSelectedCourtSlotId(null);
  }, [state.authenticated]);
  const navigate = (page, pageChanges = {}) => {
    if (page === 'search' && !state.authenticated) page = 'public-search';
    const changes = page === 'booking' && !state.selectedCourtId && state.page !== 'booking'
      ? { bookingDraft: createBookingDraft(state.search.date) } : {};
    updatePage(page, { ...changes, ...pageChanges });
    refreshBackend().catch(() => {});
  };
  const openAuth = mode => update({ showAuth: true, authMode: mode });
  const openCourtDetail = court => {
    const matchingSlot = state.search.slotTime && state.authenticated && role === 'customer'
      ? getAvailableCourtSlots(court, state.search.date, state.bookings).find(slot => slot.start === state.search.slotTime)
      : null;
    setSelectedCourtSlotId(matchingSlot?.id ?? null);
    setModal({ type: 'court', court });
  };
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
    if (managesCourts) return;
    if (!state.authenticated) { openAuth('login'); return notify('Bạn có thể xem lịch trống công khai; hãy đăng nhập để tạo đơn.', 'Cần đăng nhập để đặt sân'); }
    updatePage('booking', { selectedCourtId: court.id, bookingDraft: { ...createBookingDraft(date), slotId: slot.id } });
  };
  const createBooking = async (contact) => {
    const court = courtById(state.selectedCourtId);
    const slot = court?.slots.find(item => item.id === state.bookingDraft.slotId);
    if (!court) return notify('Vui lòng chọn sân muốn đặt.', 'Chưa chọn sân');
    if (court.status !== 'ACTIVE') return notify('Sân đang bảo trì, không thể tạo đơn mới.', 'Không thể đặt sân');
    if (!state.bookingDraft.date || !slot) return notify('Vui lòng chọn ngày và khung giờ sử dụng.', 'Thiếu thông tin');
    const now = new Date();
    const today = todayString(now);
    if (state.bookingDraft.date < today) return notify('Không thể đặt sân ở ngày đã qua.', 'Ngày sử dụng không hợp lệ');
    if (state.bookingDraft.date === today && now >= dateTime(state.bookingDraft.date, slot.start)) return notify('Khung giờ này đã bắt đầu hoặc đã kết thúc.', 'Khung giờ không hợp lệ');
    if (getSlotState({ bookings: state.bookings, courtId: court.id, date: state.bookingDraft.date, slotId: slot.id }) !== 'free') return notify('Khung giờ vừa được đặt hoặc không còn trống.', 'Lịch đã thay đổi');
    if (!state.bookingDraft.paymentReady) {
      update({ bookingDraft: { ...state.bookingDraft, paymentReady: true, contact } });
      return notify(state.bookingDraft.paymentMethod === 'CASH' ? 'Thông tin hợp lệ. Hãy gửi đơn. Người phụ trách sân sẽ xác nhận khi bạn trả tiền tại sân.' : 'Thông tin hợp lệ. Mã QR chỉ là minh họa; hãy xác nhận thanh toán mô phỏng để gửi đơn.', 'Đã xác nhận thông tin');
    }
    const paymentMethod = state.bookingDraft.paymentMethod || 'CASH';
    const paidOnline = paymentMethod !== 'CASH';
    await runAction('booking.create', { courtId: court.id, slotId: slot.id, date: state.bookingDraft.date, paymentMethod, contact }, () => {
      updatePage('bookings', { selectedCourtId: null, bookingDraft: createBookingDraft(state.search.date), customerBookingFilter: 'all' });
      notify(paidOnline ? 'Đơn đã ghi nhận thanh toán mô phỏng và gửi đến người phụ trách sân.' : 'Đơn đã gửi đến người phụ trách sân. Bạn thanh toán tại sân khi đến chơi.', 'Đã tạo đơn');
    });
  };
  const recordCashPayment = booking => {
    if (!managesCourts || !canRecordCashPayment(booking)) return notify('Chỉ có thể ghi nhận tiền mặt cho đơn đã xác nhận và chọn trả tại sân.', 'Không thể thanh toán');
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
  const confirmBooking = booking => updateBooking(booking, { status: 'DA_XAC_NHAN' }, `Đơn ${booking.id} đã được xác nhận.`);
  const cancelBooking = booking => { const court = courtById(booking.courtId); const slot = slotByBooking(booking); if (!canCancel(booking, role, court, slot)) return notify('Đơn không còn trong thời hạn hủy hoặc đã kết thúc.', 'Không thể hủy đơn'); setModal({ type: 'form', formType: 'cancel-booking', booking }); };
  const rejectBooking = booking => setModal({ type: 'form', formType: 'reject-booking', booking });
  const completeBooking = booking => { if (!canComplete(booking, courtById(booking.courtId), slotByBooking(booking))) return notify('Chỉ được hoàn thành sau giờ kết thúc và khi đã thanh toán đủ.', 'Chưa đủ điều kiện'); updateBooking(booking, { status: 'HOAN_THANH' }, `Đơn ${booking.id} đã chuyển sang Hoàn thành.`); };

  const saveProfile = form => {
    const email = form.email?.trim().toLowerCase() || null;
    if (!form.name?.trim() || !form.phone?.trim()) return notify('Họ tên và số điện thoại không được để trống.', 'Dữ liệu chưa hợp lệ');
    if (email && state.accounts.some(item => item.id !== account.id && item.email?.toLowerCase() === email)) return notify('Email này đã được sử dụng bởi tài khoản khác.', 'Không thể lưu thông tin');
    runAction('profile.update', { name: form.name.trim(), phone: form.phone.trim(), email }, () => notify('Thông tin cá nhân đã được cập nhật.', 'Đã lưu thông tin'));
  };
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
    const slots = values.slots.map((slot, index) => ({ ...slot, price: slot.price === '' ? NaN : Number(slot.price), label: `${slot.start} – ${slot.end}`, id: slot.id || `slot-${Date.now()}-${index}` }));
    if (slots.some(slot => !slot.start || !slot.end || !Number.isInteger(slot.price) || slot.price < 0 || toMinutes(slot.end) <= toMinutes(slot.start))) return notify('Kiểm tra lại giờ bắt đầu, giờ kết thúc và giá thuê.', 'Khung giờ chưa hợp lệ');
    const ordered = [...slots].sort((first, second) => toMinutes(first.start) - toMinutes(second.start));
    if (ordered.some((slot, index) => index > 0 && toMinutes(slot.start) < toMinutes(ordered[index - 1].end))) return notify('Các khung giờ không được chồng lấn lên nhau.', 'Khung giờ chưa hợp lệ');
    if (modal.court && state.bookings.some(booking => booking.courtId === modal.court.id && !slots.some(slot => slot.id === booking.slotId))) return notify('Không thể xóa khung giờ đã có lịch sử đặt sân.', 'Khung giờ đang được sử dụng');
    const nextCourt = { ...(modal.court ? { id: modal.court.id } : {}), name, type, address, status: values.status || 'ACTIVE', slots };
    runAction('court.save', nextCourt, () => { setModal(null); notify(modal.court ? `Đã cập nhật sân ${name}.` : `Đã thêm sân ${name}.`, modal.court ? 'Đã lưu thông tin sân' : 'Đã thêm sân'); });
  };
  const changePassword = () => setModal({ type: 'form', formType: 'password' });
  const toggleAccount = target => runAction('admin.toggle', { id: target.id, status: target.status === 'HOAT_DONG' ? 'KHOA' : 'HOAT_DONG' },
    () => notify(`Tài khoản ${target.name} đã được cập nhật.`, 'Đã cập nhật tài khoản'));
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
      return <HomePage courts={state.courts} bookings={state.bookings} date={state.search.date} search={state.search}
        onSearchChange={changes => update({ search: { ...state.search, ...changes } })}
        onSearch={() => navigate('search')} onViewCourt={openCourtDetail} />;
    }
    if (state.page === 'dashboard') return <Dashboard {...{ role, account, bookings: state.bookings, courts: state.courts, transactions: state.transactions, onNavigate: navigate }} />;
    if (state.page === 'search') return <CourtSearch courts={state.courts} bookings={state.bookings} search={state.search} onSearchChange={changes => update({ search: { ...state.search, ...changes } })} onApply={() => notify('Đã cập nhật danh sách sân và khung giờ trống.', 'Đã áp dụng bộ lọc')} onViewCourt={openCourtDetail} />;
    if (state.page === 'booking') return <BookingPage
      account={account} courts={state.courts} court={courtById(state.selectedCourtId)} bookings={state.bookings} draft={state.bookingDraft}
      onCourtChange={courtId => update({ selectedCourtId: courtId || null, bookingDraft: { ...state.bookingDraft, slotId: null, paymentReady: false } })}
      onChange={changes => update({ bookingDraft: { ...state.bookingDraft, ...changes, paymentReady: false } })}
      onCreate={createBooking} onBack={() => navigate('search')}
    />;
    if (state.page === 'bookings') return <BookingList bookings={customerBookings} courts={state.courts} filter={state.customerBookingFilter} onFilter={value => value === 'go-search' ? navigate('search') : update({ customerBookingFilter: value })} onView={openBooking} onCancel={cancelBooking} onConfirm={() => {}} onReject={() => {}} onComplete={completeBooking} />;
    if (state.page === 'profile') return <ProfilePage account={account} onSave={saveProfile} onPassword={changePassword} />;
    if (state.page === 'admin-orders') return <BookingList admin bookings={state.bookings} courts={state.courts} accounts={state.accounts}
      filter={state.orderFilter} onFilter={value => update({ orderFilter: value })} onView={openBooking} onCancel={cancelBooking}
      onConfirm={confirmBooking} onReject={rejectBooking} onComplete={completeBooking} onPayOnsite={recordCashPayment} />;
    if (state.page === 'admin-courts') return <CourtManagement courts={state.courts} bookings={state.bookings}
      onAdd={addCourt} onEdit={editCourt} onDelete={deleteCourt}
      onToggle={court => runAction('court.status', { id: court.id, status: court.status === 'ACTIVE' ? 'MAINTENANCE' : 'ACTIVE' }, () => notify(`Đã cập nhật trạng thái sân ${court.name}.`, 'Đã lưu danh mục'))} onView={openCourtDetail} />;
    if (state.page === 'admin-accounts') return <AdminAccounts accounts={state.accounts} currentAccountId={account.id} onToggle={toggleAccount} />;
    if (state.page === 'admin-reports') return <AdminReports filters={state.report} bookings={state.bookings} transactions={state.transactions} courts={state.courts}
      onApply={report => update({ report })} />;
    return <Dashboard {...{ role, account, bookings: state.bookings, courts: state.courts, transactions: state.transactions, onNavigate: navigate }} />;
  };

  const modalCourt = modal?.type === 'court' ? courtById(modal.court.id) : null;
  const selectedCourtSlot = modalCourt
    ? getAvailableCourtSlots(modalCourt, state.search.date, state.bookings).find(slot => slot.id === selectedCourtSlotId)
    : null;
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
      ? <CourtEditorModal court={modal.court} bookings={state.bookings} onClose={() => setModal(null)} onSubmit={submitCourtEditor} />
      : modal?.type === 'delete-court'
        ? <Modal title="Xóa sân khỏi danh mục" onClose={() => setModal(null)} actions={<><button className="btn btn-outline" onClick={() => setModal(null)}>Hủy</button><button className="btn btn-danger" onClick={confirmDeleteCourt}>Xóa sân</button></>}>
          <div className="delete-confirmation"><span className="delete-confirmation-icon">!</span><strong>Bạn có chắc muốn xóa {modal.court.name}?</strong><p>Sân sẽ bị xóa khỏi danh sách sân. Chỉ những sân chưa có lịch sử đặt mới được xóa.</p></div>
        </Modal>
        : modal?.type === 'booking'
            ? (() => {
              const booking = state.bookings.find(item => item.id === modal.booking.id);
              if (!booking || (!managesCourts && booking.customerId !== account.id)) return null;
              const court = courtById(booking.courtId);
              const slot = slotByBooking(booking);
              const payments = state.transactions.filter(item => item.bookingId === booking.id);
              const payment = payments.find(item => item.status === 'DA_THANH_TOAN') || payments[0];
              const paymentTime = payment?.paidAt || payment?.createdAt;
              const paymentLabel = payment?.status === 'DA_THANH_TOAN' ? 'Thanh toán lúc' : 'Đã gửi lúc';
              return <Modal title={`Chi tiết đơn ${booking.id}`} onClose={() => setModal(null)} actions={<>
                <button className="btn btn-outline" onClick={() => setModal(null)}>Đóng</button>
                {role === 'customer' && booking.paymentStatus !== 'DA_THANH_TOAN' && !payment && booking.paymentMethod !== 'CASH' && !['DA_HUY', 'TU_CHOI'].includes(booking.status) && <button className="btn btn-primary" onClick={() => openPaymentQr(booking)}>Thanh toán 100%</button>}
                {managesCourts && booking.status === 'CHO_XAC_NHAN' && <><button className="btn btn-danger" onClick={() => rejectBooking(booking)}>Từ chối</button><button className="btn btn-primary" onClick={() => confirmBooking(booking)}>Xác nhận đơn</button></>}
                {managesCourts && canRecordCashPayment(booking) && <button className="btn btn-secondary" onClick={() => recordCashPayment(booking)}>Ghi nhận tiền mặt</button>}
                {managesCourts && canComplete(booking, court, slot) && <button className="btn btn-primary" onClick={() => completeBooking(booking)}>Hoàn thành</button>}
                {canCancel(booking, role, court, slot) && <button className="btn btn-danger" onClick={() => cancelBooking(booking)}>Hủy lịch</button>}
              </>}>
                <BookingSummary booking={booking} court={court} slot={slot} />
                <div className="booking-detail-payment">
                  <PaymentBadge booking={booking} />
                  {paymentTime && <span className="field-help">{paymentLabel} {formatDateTime(paymentTime)}</span>}
                </div>
                {booking.cancellationReason && <div className="summary-row"><span>{booking.status === 'TU_CHOI' ? 'Lý do từ chối' : 'Lý do hủy'}</span><strong>{booking.cancellationReason}</strong></div>}
              </Modal>;
            })()
            : modalCourt
              ? <Modal wide title={modalCourt.name} onClose={() => { setModal(null); setSelectedCourtSlotId(null); }} actions={<>
                <button className="btn btn-outline" onClick={() => { setModal(null); setSelectedCourtSlotId(null); }}>Đóng</button>
                {state.authenticated && role === 'customer' && <button className="btn btn-primary" disabled={!selectedCourtSlot} onClick={() => {
                  const slot = selectedCourtSlot;
                  setModal(null);
                  setSelectedCourtSlotId(null);
                  if (slot) handleSelectSlot(modalCourt, slot, state.search.date);
                }}>Đặt sân <span aria-hidden="true">→</span></button>}
                {!state.authenticated && <button className="btn btn-primary" onClick={() => {
                  setModal(null);
                  openAuth('login');
                }}>Đăng nhập để đặt sân</button>}
              </>}>
                <CourtDetail court={modalCourt} date={state.search.date} bookings={state.bookings} selectedSlotId={selectedCourtSlotId}
                  onSelectSlot={state.authenticated && role === 'customer' ? setSelectedCourtSlotId : undefined} isGuest={!state.authenticated} />
              </Modal>
              : null;

  const chatbot = <Chatbot courts={state.courts} bookings={state.bookings} onNavigate={navigate} />;
  const isPublicSearch = ['public-search', 'search'].includes(state.page);
  const body = state.authenticated ? (
    <AppShell {...{ state, account, role, fullWidth: isCustomerHome, onNavigate: navigate, onLogout: handleLogout }}
      onBookings={() => updatePage('bookings', { customerBookingFilter: 'all' })} chatbot={chatbot}>
      <ProtectedRoute page={state.page} role={role} authenticated={state.authenticated} fallback={<Dashboard {...{ role, account, bookings: state.bookings, courts: state.courts, transactions: state.transactions, onNavigate: navigate }} />}>
        {renderPage()}
      </ProtectedRoute>
    </AppShell>
  ) : (
    <PublicShell isSearch={isPublicSearch} onHome={() => updatePage('dashboard')} onSearch={() => updatePage('public-search')}
      onLogin={() => openAuth('login')} onRegister={() => openAuth('register')} chatbot={chatbot}>
      {isPublicSearch ? <div className="public-page-content">
        <CourtSearch courts={state.courts} bookings={state.bookings} search={state.search}
          onSearchChange={changes => update({ search: { ...state.search, ...changes } })}
          onApply={() => notify('Đã cập nhật danh sách sân và khung giờ trống.', 'Đã áp dụng bộ lọc')} onViewCourt={openCourtDetail} />
      </div> : <HomePage publicMode courts={state.courts} bookings={state.bookings} date={state.search.date} search={state.search}
        onSearchChange={changes => update({ search: { ...state.search, ...changes } })} onSearch={() => updatePage('public-search')} onViewCourt={openCourtDetail} />}
    </PublicShell>
  );

  return <>{body}
    {state.showAuth && <AuthModal mode={state.authMode} onModeChange={authMode => update({ authMode })} onClose={() => update({ showAuth: false })} onLogin={handleLogin} onRegister={handleRegister} />}
    {(state.authenticated || modal?.type === 'court') && modalContent}
    {state.authenticated && qrBooking && <Modal title="Thanh toán QR mô phỏng" onClose={() => setQrBooking(null)} actions={<><button className="btn btn-outline" onClick={() => setQrBooking(null)}>Để sau</button><button className="btn btn-primary" onClick={confirmQrPayment}>Xác nhận mô phỏng</button></>}>
      <div className="qr-payment"><DemoQr value={qrBooking.id} /><strong>{money(qrBooking.total)}</strong><span>Đơn {qrBooking.id}</span><p>Nhấn xác nhận để ghi nhận giao dịch mô phỏng.</p></div>
    </Modal>}
    <Toast toast={toast} />
  </>;
}
