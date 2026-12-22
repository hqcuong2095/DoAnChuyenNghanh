import React from 'react';
import { dateTime, formatDate, getSlotState, money } from '../../utils';
import { getCourtPhoto } from './courtPhotos';

export function CourtDetail({ court, date, bookings, selectedSlotId, onSelectSlot, isGuest = true }) {
  const maintenance = court.status !== 'ACTIVE';
  const photo = getCourtPhoto(court.id);
  const readOnly = !onSelectSlot;
  const now = new Date();
  const unavailableLabels = {
    maintenance: 'Bảo trì',
    booked: 'Đã đặt',
    expired: 'Đã qua giờ'
  };
  return <div className="court-detail">
    <div className={`court-detail-hero ${maintenance ? 'maintenance' : ''}`}>
      <div><span className="court-detail-type">{court.type}</span><h3>{court.name}</h3><p>{court.address}</p></div>
      <span className={`status ${maintenance ? 'status-danger' : 'status-success'}`}>{maintenance ? 'Bảo trì' : 'Đang hoạt động'}</span>
    </div>
    {photo && <figure className="court-detail-photo">
      <img src={photo} alt={`Hình minh họa sân ${court.type.toLocaleLowerCase('vi-VN')}`} decoding="async" />
      <figcaption>Ảnh minh họa</figcaption>
    </figure>}
    <div className="court-detail-content">
      <section className="court-detail-section">
        <div className="court-detail-section-heading"><div><div className="eyebrow">Lịch sử dụng</div><h3>Khung giờ & giá thuê</h3></div><span className="scope-chip">{formatDate(date)}</span></div>
        <div className="court-detail-slots">
          {court.slots.map(slot => {
            const slotState = maintenance ? 'maintenance'
              : dateTime(date, slot.start) <= now ? 'expired' : getSlotState({ bookings, courtId: court.id, date, slotId: slot.id });
            const isFree = slotState === 'free';
            const selectable = isFree && !readOnly;
            const isSelected = selectable && selectedSlotId === slot.id;
            const select = selectable ? () => onSelectSlot(slot.id) : undefined;
            return <div key={slot.id} className={`court-detail-slot ${slotState}${selectable ? ' selectable' : ''}${isSelected ? ' selected' : ''}`}
              role={selectable ? 'button' : undefined} tabIndex={selectable ? 0 : undefined} aria-pressed={selectable ? isSelected : undefined}
              onClick={select} onKeyDown={selectable ? event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select(); } } : undefined}>
              <span><strong>{slot.label}</strong><small>{isSelected ? 'Đã chọn' : isFree ? 'Còn trống' : unavailableLabels[slotState]}</small></span>
              <div className="court-detail-slot-action">
                <strong className="court-detail-slot-price">{money(slot.price)}</strong>
                {selectable && <span className="court-detail-slot-hint">{isSelected ? 'Sẵn sàng đặt' : 'Chọn khung giờ'}</span>}
              </div>
            </div>;
          })}
        </div>
      </section>
      {(!readOnly || isGuest) && <aside className="court-detail-note"><span className="court-detail-note-icon">i</span><div><strong>Thông tin đặt sân</strong><p>{readOnly
        ? 'Đăng nhập để chọn khung giờ và đặt sân.'
        : 'Chọn một khung giờ còn trống, sau đó bấm “Đặt sân” bên dưới để tiếp tục tạo đơn.'}</p></div></aside>}
    </div>
  </div>;
}
