import React from 'react';
import { EmptyState, PageHeading, PaymentBadge, StatusBadge } from '../../components/common';
import { todayString } from '../../store/data';
import { formatDate, money } from '../../utils';

export function BookingPage({ court, draft, account, onChange, onCreate, onBack }) {
  const slot = court?.slots.find(item => item.id === draft.slotId) || court?.slots[0];
  const minDate = todayString();
  const method = draft.paymentMethod || 'MOMO';
  const methodLabel = { MOMO: 'MoMo', BANK_TRANSFER: 'Ngân hàng', CASH: 'Tiền mặt tại sân' }[method];
  const paymentReady = Boolean(draft.paymentReady);
  const contact = draft.contact || account;

  function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const contact = Object.fromEntries(['name', 'phone', 'email', 'note'].map(key => [key, form.get(key).trim()]));
    onCreate(contact);
  }

  return <div>
    <PageHeading eyebrow="Đặt sân" title="Tạo đơn đặt sân" description="Chọn lịch chơi và điền thông tin người đặt sân."
      actions={<button className="btn btn-outline" onClick={onBack}>Quay lại tra cứu</button>} />
    <div className="two-col">
      <form className="card card-pad" onSubmit={submit}>
        <div className="card-heading"><div><h2 className="card-title">{court?.name}</h2><p className="card-subtitle">{court?.type} · {court?.address}</p></div></div>
        <div className="field-grid">
          <label className="field"><span className="field-label">Ngày sử dụng</span>
            <input className="field-control" required type="date" min={minDate} value={draft.date} onChange={e => onChange({ date: e.target.value })} /></label>
          <label className="field"><span className="field-label">Khung giờ</span>
            <select className="field-control" value={draft.slotId} onChange={e => onChange({ slotId: e.target.value })}>
              {court?.slots.map(item => <option key={item.id} value={item.id}>{item.label} — {money(item.price)}</option>)}
            </select></label>
        </div>
        <h3 className="booking-contact-heading">Thông tin người đặt</h3>
        <div className="field-grid">
          <label className="field"><span className="field-label">Họ và tên</span><input className="field-control" name="name" autoComplete="name" required pattern={'.*\\S.*'} defaultValue={contact.name} /></label>
          <label className="field"><span className="field-label">Số điện thoại</span><input className="field-control" name="phone" type="tel" autoComplete="tel" required pattern={'\\+?(?:[0-9] *){9,15}'} title="Nhập từ 9 đến 15 chữ số, có thể có mã quốc gia." defaultValue={contact.phone} /></label>
          <label className="field"><span className="field-label">Email</span><input className="field-control" name="email" type="email" autoComplete="email" required defaultValue={contact.email} /></label>
          <label className="field"><span className="field-label">Hình thức thanh toán</span>
            <select className="field-control" value={method} onChange={e => onChange({ paymentMethod: e.target.value })}>
              <option value="MOMO">MoMo</option><option value="BANK_TRANSFER">Chuyển khoản ngân hàng</option><option value="CASH">Tiền mặt tại sân</option>
            </select></label>
          <label className="field booking-note-field"><span className="field-label">Ghi chú (tùy chọn)</span><textarea className="field-control" name="note" rows="3" defaultValue={contact.note || ''} /></label>
        </div>
        <button className="btn btn-primary btn-full" type="submit" style={{ marginTop: 18 }}>{paymentReady ? (method === 'CASH' ? 'Gửi đơn đặt sân' : 'Tôi đã thanh toán (mô phỏng)') : 'Xác nhận thông tin'}</button>
      </form>
      <aside className="card card-pad booking-price-card">
        <div className="eyebrow">Tóm tắt đơn</div><div className="price-big">{money(slot?.price)}</div>
        <div className="summary-row"><span>Ngày</span><strong>{formatDate(draft.date)}</strong></div>
        <div className="summary-row"><span>Khung giờ</span><strong>{slot?.label}</strong></div>
        <div className="summary-row"><span>Thanh toán</span><strong>{methodLabel}</strong></div>
        {paymentReady && (method !== 'CASH' ? <div className="booking-qr-panel">
          <strong>Mã QR {methodLabel}</strong><div className="booking-qr-code" data-method={method} role="img" aria-label={`Mã QR minh họa ${methodLabel}`} />
          <small>Mã QR chỉ để minh họa, chưa kết nối thanh toán thật. Nhấn nút xác nhận để ghi nhận giao dịch mô phỏng.</small>
        </div> : <div className="booking-qr-panel">
          <strong>Thanh toán tiền mặt tại sân</strong><p>Gửi đơn đặt sân trước. Quản trị viên sẽ xác nhận khoản thanh toán khi bạn trả tiền tại sân.</p>
        </div>)}
      </aside>
    </div>
  </div>;
}

function BookingRow({ booking, court, slot, admin, onView, onCancel, onConfirm, onReject, onComplete, onPayOnsite }) {
  return <article className="booking-item card"><div className="booking-main"><div className="booking-id">{booking.id}</div><h3>{court?.name}</h3><p>{formatDate(booking.date)} · {slot?.label}</p><div className="booking-badges"><StatusBadge status={booking.status} /><PaymentBadge booking={booking} /></div></div><div className="booking-total"><span>Tổng tiền</span><strong>{money(booking.total)}</strong></div><div className="booking-actions"><button className="btn btn-outline btn-sm" onClick={() => onView(booking)}>Chi tiết</button>{admin && booking.status === 'CHO_XAC_NHAN' && <><button className="btn btn-secondary btn-sm" onClick={() => onConfirm(booking)}>Xác nhận</button><button className="btn btn-danger btn-sm" onClick={() => onReject(booking)}>Từ chối</button></>}{!admin && ['CHO_XAC_NHAN', 'DA_XAC_NHAN'].includes(booking.status) && <button className="btn btn-outline btn-sm" onClick={() => onCancel(booking)}>Hủy lịch</button>}{admin && ['CHO_XAC_NHAN', 'DA_XAC_NHAN'].includes(booking.status) && <button className="btn btn-outline btn-sm" onClick={() => onCancel(booking)}>Hủy lịch</button>}{admin && booking.status === 'DA_XAC_NHAN' && booking.paymentStatus !== 'DA_THANH_TOAN' && <button className="btn btn-secondary btn-sm" onClick={() => onPayOnsite(booking)}>Xác nhận tiền mặt</button>}{admin && booking.status === 'DA_XAC_NHAN' && <button className="btn btn-primary btn-sm" onClick={() => onComplete(booking)}>Hoàn thành</button>}</div></article>;
}

export function BookingList({ admin = false, bookings, courts, filter, onFilter, onView, onCancel, onConfirm, onReject, onComplete, onPayOnsite }) {
  const filtered = filter === 'all' ? bookings : bookings.filter(booking => booking.status === filter);
  const emptyDetail = filter === 'all'
    ? (admin ? 'Chưa có đơn đặt sân nào từ khách hàng.' : 'Bạn chưa tạo đơn nào. Hãy tìm sân phù hợp và đặt lịch ngay.')
    : 'Thử xem tất cả đơn hoặc chọn trạng thái khác.';
  return <div><PageHeading eyebrow={admin ? 'Quản trị đơn' : 'Đơn của tôi'} title={admin ? 'Quản lý đơn đặt sân' : 'Lịch sử đặt sân'} description={admin ? 'Xác nhận, từ chối, hủy và hoàn thành đơn theo đúng trạng thái.' : 'Theo dõi trạng thái, thanh toán và hủy đơn trong thời hạn cho phép.'} actions={!admin && <button className="btn btn-primary" onClick={() => onFilter('go-search')}>Đặt sân mới</button>} /><article className="card filter-card booking-filter-card"><div className="filter-inline"><label className="field"><span className="field-label">Trạng thái</span><select className="field-control" value={filter} onChange={event => onFilter(event.target.value)}><option value="all">Tất cả</option><option value="CHO_XAC_NHAN">Chờ xác nhận</option><option value="DA_XAC_NHAN">Đã xác nhận</option><option value="HOAN_THANH">Hoàn thành</option><option value="DA_HUY">Đã hủy</option><option value="TU_CHOI">Từ chối</option></select></label></div></article><div className="section-heading-row booking-section-heading"><div><div className="eyebrow">Danh sách đơn</div><h2 className="section-title">{filtered.length} đơn</h2></div></div>{filtered.length ? <div className="booking-list booking-history-list">{filtered.map(booking => { const court = courts.find(item => item.id === booking.courtId); const slot = court?.slots.find(item => item.id === booking.slotId); return <BookingRow key={booking.id} {...{ booking, court, slot, admin, onView, onCancel, onConfirm, onReject, onComplete, onPayOnsite }} />; })}</div> : <EmptyState title={filter === 'all' ? 'Chưa có đơn đặt sân' : 'Không có đơn ở trạng thái này'} detail={emptyDetail} icon="▤" actions={<>{filter !== 'all' && <button className="btn btn-outline btn-sm" onClick={() => onFilter('all')}>Xem tất cả đơn</button>}{!admin && <button className="btn btn-primary btn-sm" onClick={() => onFilter('go-search')}>Tìm sân trống</button>}</>} />}</div>;
}
