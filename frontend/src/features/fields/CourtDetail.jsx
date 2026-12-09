import React from 'react';
import { formatDate, getSlotState, money } from '../../utils';

export function CourtDetail({ court, date, bookings, selectedSlotId, onSelectSlot }) {
  const maintenance = court.status !== 'ACTIVE';
  return <div className="court-detail">
    <div className={`court-detail-hero ${maintenance ? 'maintenance' : ''}`}>
      <div><span className="court-detail-type">{court.type}</span><h3>{court.name}</h3><p>{court.address}</p></div>
      <span className={`status ${maintenance ? 'status-danger' : 'status-success'}`}>{maintenance ? 'Bảo trì' : 'Đang hoạt động'}</span>
    </div>
    <div className="court-detail-content">
      <section className="court-detail-section">
        <div className="court-detail-section-heading"><div><div className="eyebrow">Lịch sử dụng</div><h3>Khung giờ & giá thuê</h3></div><span className="scope-chip">{formatDate(date)}</span></div>
        <div className="court-detail-slots">
          {court.slots.map(slot => {
            const slotState = maintenance ? 'maintenance' : getSlotState({ bookings, courtId: court.id, date, slotId: slot.id });
            const isFree = slotState === 'free';
            const isSelected = selectedSlotId === slot.id;
            return <div key={slot.id} className={`court-detail-slot ${slotState} ${isSelected ? 'selected' : ''}`} role={isFree ? 'button' : undefined} tabIndex={isFree ? 0 : -1} aria-pressed={isFree ? isSelected : undefined} onClick={() => isFree && onSelectSlot(slot.id)} onKeyDown={event => { if (isFree && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); onSelectSlot(slot.id); } }}>
              <span><strong>{slot.label}</strong><small>{isSelected ? 'Đã chọn' : isFree ? 'Còn trống' : slotState === 'booked' ? 'Đã được đặt' : 'Tạm ngừng nhận đơn'}</small></span>
              <div className="court-detail-slot-action"><strong className="court-detail-slot-price">{money(slot.price)}</strong>{isFree ? <span className="court-detail-slot-hint">{isSelected ? 'Sẵn sàng đặt' : 'Chọn khung giờ'}</span> : <b>{slotState === 'booked' ? 'Đã đặt' : 'Bảo trì'}</b>}</div>
            </div>;
          })}
        </div>
      </section>
      <aside className="court-detail-note"><span className="court-detail-note-icon">i</span><div><strong>Thông tin đặt sân</strong><p>Chọn một khung giờ còn trống, sau đó bấm “Đặt sân” bên dưới để tiếp tục tạo đơn.</p></div></aside>
    </div>
  </div>;
}
