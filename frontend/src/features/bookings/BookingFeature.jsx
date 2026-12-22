import React from 'react';
import { EmptyState, PageHeading, PaymentBadge, StatusBadge } from '../../components/common';
import CourtIcon from '../../components/common/CourtIcon';
import { todayString } from '../../store/data';
import { canCancel, canComplete, canRecordCashPayment, formatDate, getAvailableCourtSlots, money, statusText } from '../../utils';
import AdminHeading from '../admin/AdminHeading';
import { getCourtPhoto } from '../courts/courtPhotos';
import { DemoQr } from './DemoQr';

const paymentMethodLabels = {
  CASH: 'Tiền mặt tại sân',
  QR: 'QR mô phỏng',
  MOMO: 'QR mô phỏng (MoMo)',
  BANK_TRANSFER: 'QR mô phỏng (chuyển khoản)'
};
const bookingFilterOptions = [
  ['all', 'Tất cả'],
  ['unpaid', 'Chưa thanh toán'],
  ...['CHO_XAC_NHAN', 'DA_XAC_NHAN', 'DA_HUY', 'TU_CHOI', 'HOAN_THANH'].map(status => [status, statusText[status]])
];

export function BookingPage({ courts, court, bookings, draft, account, onCourtChange, onChange, onCreate, onBack }) {
  const now = new Date();
  const minDate = todayString(now);
  const activeCourts = courts.filter(item => item.status === 'ACTIVE');
  const selectedCourt = court?.status === 'ACTIVE' ? court : null;
  const availableSlots = selectedCourt && draft.date >= minDate ? getAvailableCourtSlots(selectedCourt, draft.date, bookings, now) : [];
  const slot = availableSlots.find(item => item.id === draft.slotId);
  const slotPlaceholder = !selectedCourt ? 'Chọn sân trước' : !draft.date || draft.date < minDate ? 'Chọn ngày hợp lệ' : availableSlots.length ? 'Chọn khung giờ' : 'Không còn khung giờ trống';
  const method = draft.paymentMethod || 'CASH';
  const methodLabel = paymentMethodLabels[method];
  const paymentReady = Boolean(draft.paymentReady && slot);
  const contact = draft.contact || account;

  function submit(event) {
    event.preventDefault();
    if (!slot) return;
    const form = new FormData(event.currentTarget);
    const contact = Object.fromEntries(['name', 'phone', 'email', 'note'].map(key => [key, form.get(key).trim()]));
    onCreate(contact);
  }

  return <div>
    <PageHeading eyebrow="Đặt sân" title="Tạo đơn đặt sân" description="Chọn lịch chơi và điền thông tin người đặt sân."
      actions={<button className="btn btn-outline" onClick={onBack}>Quay lại tra cứu</button>} />
    <div className="two-col">
      <form className="card card-pad" onSubmit={submit} key={`${account.id || 'guest'}-${contact.name || ''}-${contact.phone || ''}-${contact.email || ''}`}>
        <div className="card-heading"><div><h2 className="card-title">Lịch chơi</h2>{selectedCourt && <p className="card-subtitle">{selectedCourt.type} · {selectedCourt.address}</p>}</div></div>
        <div className="field-grid">
          <label className="field booking-court-field">
            <span className="field-label">Sân</span>
            <select className="field-control" required value={selectedCourt?.id || ''} onChange={event => onCourtChange(event.target.value)}>
              <option value="">{activeCourts.length ? 'Chọn sân muốn đặt' : 'Chưa có sân đang hoạt động'}</option>
              {activeCourts.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          <label className="field"><span className="field-label">Ngày sử dụng</span>
            <input className="field-control" required type="date" min={minDate} value={draft.date} onChange={e => onChange({ date: e.target.value, slotId: null })} /></label>
          <label className="field"><span className="field-label">Khung giờ</span>
            <select className="field-control" required disabled={!availableSlots.length} value={slot?.id || ''} onChange={e => onChange({ slotId: e.target.value })}>
              <option value="">{slotPlaceholder}</option>
              {availableSlots.map(item => <option key={item.id} value={item.id}>{item.label} — {money(item.price)}</option>)}
            </select></label>
        </div>
        <h3 className="booking-contact-heading">Thông tin người đặt</h3>
        <div className="field-grid">
          <label className="field"><span className="field-label">Họ và tên</span><input className="field-control" name="name" autoComplete="name" required pattern={'.*\\S.*'} defaultValue={contact.name || ''} /></label>
          <label className="field"><span className="field-label">Số điện thoại</span><input className="field-control" name="phone" type="tel" autoComplete="tel" required pattern={'\\+?(?:[0-9] *){9,15}'} title="Nhập từ 9 đến 15 chữ số, có thể có mã quốc gia." defaultValue={contact.phone || ''} /></label>
          <label className="field"><span className="field-label">Email</span><input className="field-control" name="email" type="email" autoComplete="email" required defaultValue={contact.email || ''} /></label>
          <label className="field"><span className="field-label">Hình thức thanh toán</span>
            <select className="field-control" value={method} onChange={e => onChange({ paymentMethod: e.target.value })}>
              <option value="CASH">Tiền mặt tại sân</option><option value="QR">QR mô phỏng</option>
            </select></label>
          <label className="field booking-note-field"><span className="field-label">Ghi chú (tùy chọn)</span><textarea className="field-control" name="note" rows="3" defaultValue={contact.note || ''} /></label>
        </div>
        <button className="btn btn-primary btn-full" type="submit" disabled={!slot} style={{ marginTop: 18 }}>{paymentReady ? (method === 'CASH' ? 'Gửi đơn đặt sân' : 'Tôi đã thanh toán (mô phỏng)') : 'Xác nhận thông tin'}</button>
      </form>
      <aside className="card card-pad booking-price-card">
        <div className="eyebrow">Tóm tắt đơn</div><div className="price-big">{slot ? money(slot.price) : '—'}</div>
        <div className="summary-row"><span>Sân</span><strong>{selectedCourt?.name || 'Chưa chọn sân'}</strong></div>
        <div className="summary-row"><span>Ngày</span><strong>{formatDate(draft.date)}</strong></div>
        <div className="summary-row"><span>Khung giờ</span><strong>{slot?.label || 'Chưa chọn khung giờ'}</strong></div>
        <div className="summary-row"><span>Thanh toán</span><strong>{methodLabel}</strong></div>
        {paymentReady && (method !== 'CASH' ? <div className="booking-qr-panel">
          <strong>Mã QR mô phỏng</strong><DemoQr value={slot.id} />
          <small>Nhấn xác nhận để ghi nhận giao dịch mô phỏng.</small>
        </div> : <div className="booking-qr-panel">
          <strong>Thanh toán tiền mặt tại sân</strong><p>Gửi đơn đặt sân trước. Người phụ trách sân sẽ xác nhận khoản thanh toán khi bạn trả tiền tại sân.</p>
        </div>)}
      </aside>
    </div>
  </div>;
}

function AdminBookingRow({ booking, court, slot, customer, onView, onCancel, onConfirm, onReject, onComplete, onPayOnsite }) {
  const pending = booking.status === 'CHO_XAC_NHAN';
  const customerName = booking.contact?.name || customer?.name;
  return <article className="admin-order">
    <div className="admin-order-copy">
      <span className="admin-record-icon"><CourtIcon name="calendar" /></span>
      <div>
        <span className="admin-order-id">{booking.id}</span>
        <h3>{court?.name || 'Sân đã đặt'}</h3>
        <p><time dateTime={booking.date}>{formatDate(booking.date)}</time>{slot?.label && ` · ${slot.label}`}</p>
        {customerName && <p><CourtIcon name="user" />{customerName}</p>}
      </div>
    </div>
    <div className="admin-order-total">
      <strong>{money(booking.total)}</strong>
      <div className="booking-badges"><StatusBadge status={booking.status} /><PaymentBadge booking={booking} /></div>
      {paymentMethodLabels[booking.paymentMethod] && <p><CourtIcon name="wallet" />{paymentMethodLabels[booking.paymentMethod]}</p>}
    </div>
    <div className="admin-row-actions">
      <button className="btn btn-outline btn-sm" onClick={() => onView(booking)}>Chi tiết</button>
      {pending && <>
        <button className="btn btn-danger btn-sm" onClick={() => onReject(booking)}>Từ chối</button>
        <button className="btn btn-primary btn-sm" onClick={() => onConfirm(booking)}>Xác nhận</button>
      </>}
      {canCancel(booking, 'admin', court, slot) && <button className="btn btn-outline btn-sm" onClick={() => onCancel(booking)}>Hủy lịch</button>}
      {canRecordCashPayment(booking) && <button className="btn btn-secondary btn-sm" onClick={() => onPayOnsite(booking)}>Ghi nhận tiền mặt</button>}
      {canComplete(booking, court, slot) && <button className="btn btn-primary btn-sm" onClick={() => onComplete(booking)}>Hoàn thành</button>}
    </div>
  </article>;
}

function CustomerBookingRow({ booking, court, slot, onView, onCancel }) {
  const photo = getCourtPhoto(booking.courtId);
  const method = paymentMethodLabels[booking.paymentMethod];
  const cancelAllowed = canCancel(booking, 'customer', court, slot);

  return <article className="booking-item card">
    <div className="customer-booking-main">
      <div className="customer-booking-photo">
        {photo ? <img src={photo} alt="" loading="lazy" decoding="async" /> : <CourtIcon name="calendar" />}
      </div>
      <div className="customer-booking-copy">
        <h3>{court?.name || 'Sân đã đặt'}</h3>
        <div className="customer-booking-meta">
          <span><CourtIcon name="calendar" /><time dateTime={booking.date}>{formatDate(booking.date)}</time></span>
          {slot?.label && <span><CourtIcon name="clock" />{slot.label}</span>}
        </div>
        <div className="booking-badges"><StatusBadge status={booking.status} /><PaymentBadge booking={booking} /></div>
        <span className="customer-booking-id">Đơn {booking.id}</span>
      </div>
    </div>
    <div className="customer-booking-amount">
      <span>Tổng tiền</span>
      <strong>{money(booking.total)}</strong>
      {method && <span className="customer-booking-method"><CourtIcon name="wallet" />{method}</span>}
    </div>
    <div className="booking-actions">
      {cancelAllowed && <button type="button" className="btn btn-outline btn-sm customer-cancel-booking" onClick={() => onCancel(booking)}>Hủy lịch</button>}
      <button type="button" className="btn btn-sm btn-secondary" onClick={() => onView(booking)}>
        Chi tiết <span aria-hidden="true">→</span>
      </button>
    </div>
  </article>;
}

export function BookingList({ admin = false, bookings, courts, accounts = [], filter, onFilter, onView, onCancel, onConfirm, onReject, onComplete, onPayOnsite }) {
  const unpaidFilter = filter === 'unpaid';
  const filtered = filter === 'all' ? bookings : bookings.filter(booking => unpaidFilter
    ? booking.paymentStatus !== 'DA_THANH_TOAN' && !['DA_HUY', 'TU_CHOI'].includes(booking.status)
    : booking.status === filter);
  const emptyDetail = filter === 'all'
    ? (admin ? 'Chưa có đơn đặt sân nào từ khách hàng.' : 'Bạn chưa tạo đơn nào. Hãy tìm sân phù hợp và đặt lịch ngay.')
    : unpaidFilter ? 'Các đơn chưa thanh toán sẽ xuất hiện ở đây.' : 'Thử xem tất cả đơn hoặc chọn trạng thái khác.';
  const filterField = <label className="field">
    <span className="field-label">Trạng thái</span>
    <span className="booking-status-control">
      <CourtIcon name="filter" />
      <select className="field-control booking-status-select" value={filter} onChange={event => onFilter(event.target.value)}>
        {bookingFilterOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
    </span>
  </label>;
  const emptyTitle = unpaidFilter ? 'Không có đơn cần thanh toán' : filter === 'all' ? 'Chưa có đơn đặt sân' : 'Không có đơn ở trạng thái này';
  const rows = filtered.map(booking => {
    const court = courts.find(item => item.id === booking.courtId);
    const slot = court?.slots.find(item => item.id === booking.slotId);
    return admin ? <AdminBookingRow key={booking.id} customer={accounts.find(account => account.id === booking.customerId)}
      {...{ booking, court, slot, onView, onCancel, onConfirm, onReject, onComplete, onPayOnsite }} />
      : <CustomerBookingRow key={booking.id} {...{ booking, court, slot, onView, onCancel }} />;
  });
  const showAll = <button type="button" className="btn btn-outline btn-sm" onClick={() => onFilter('all')}>Xem tất cả đơn</button>;

  if (admin) return <div className="admin-page">
    <AdminHeading icon="calendar" title="Quản lý đơn đặt sân" description="Theo dõi lịch chơi, xử lý yêu cầu đặt sân và ghi nhận thanh toán tại sân." />
    <section className="admin-panel">
      <header className="admin-toolbar"><div><h2>Đơn đặt sân</h2><p aria-live="polite">{filtered.length} đơn</p></div>{filterField}</header>
      {rows.length ? <div className="admin-order-list">{rows}</div>
        : <EmptyState title={emptyTitle} detail={emptyDetail} icon={<CourtIcon name="calendar" />} actions={filter !== 'all' && showAll} />}
    </section>
  </div>;

  const findCourt = () => onFilter('go-search');
  const newBookingButton = <button type="button" className="btn customer-bookings-new" onClick={findCourt}>Đặt sân mới <span aria-hidden="true">→</span></button>;
  return <div className="customer-bookings-page">
    <header className="customer-bookings-hero">
      <div className="customer-bookings-intro">
        <span className="customer-bookings-hero-icon"><CourtIcon name="calendar" /></span>
        <div>
          <h1>Lịch sử đặt sân</h1>
          <p>Xem lịch chơi, trạng thái đơn và thanh toán.</p>
        </div>
      </div>
      <div className="customer-bookings-hero-actions">
        {newBookingButton}
      </div>
    </header>

    <div className="customer-bookings-toolbar">
      <div className="customer-bookings-list-heading">
        <h2>Danh sách đơn</h2>
        <span aria-live="polite">{filtered.length} đơn</span>
      </div>
      <div className="customer-bookings-filter">{filterField}</div>
    </div>
    {rows.length ? <div className="booking-list customer-booking-list">{rows}</div> : (
      <EmptyState title={emptyTitle} detail={emptyDetail} icon={<CourtIcon name="calendar" />}
        actions={<>{filter !== 'all' && showAll}<button type="button" className="btn btn-primary btn-sm" onClick={findCourt}>Tìm sân trống</button></>} />
    )}
  </div>;
}
