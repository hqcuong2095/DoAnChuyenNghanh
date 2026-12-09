import React from 'react';
import { EmptyState, PageHeading } from '../../components/common';
import { todayString } from '../../store/data';
import { formatDate, getSlotState, money } from '../../utils';

export function CourtCard({ court, date, bookings, onSelectSlot, onView }) {
  const maintenance = court.status !== 'ACTIVE';
  const freeSlots = court.slots.filter(slot => !maintenance && getSlotState({ bookings, courtId: court.id, date, slotId: slot.id }) === 'free');
  const priceText = court.slots.length
    ? `Từ ${money(Math.min(...court.slots.map(slot => slot.price)))} / khung giờ`
    : 'Chưa có giá thuê';
  return <article className="card court-card"><div data-sport={court.type} className={`court-visual ${maintenance ? 'maintenance' : ''}`}><span className="court-chip">{court.type}</span>{maintenance && <span className="court-status-over">Đang bảo trì</span>}</div><div className="court-body"><div className="court-title-row"><div><h3 className="court-title">{court.name}</h3><p className="court-meta">{court.address}</p></div><span className={`status ${maintenance ? 'status-danger' : 'status-success'}`}>{maintenance ? 'Bảo trì' : 'Hoạt động'}</span></div><div className="court-availability"><span className={`availability-dot ${maintenance ? 'is-muted' : ''}`}></span><strong>{maintenance ? 'Tạm ngừng nhận đơn' : `${freeSlots.length}/${court.slots.length} khung giờ còn trống`}</strong><span>Ngày {formatDate(date)}</span></div><div className="court-footer"><strong className="court-card-price">{priceText}</strong><button type="button" className="btn btn-primary btn-sm" onClick={() => onView(court)}>Chi tiết <span aria-hidden="true">→</span></button></div></div></article>;
}

export default function CourtSearch({ courts, bookings, search, publicMode = false, onSearchChange, onApply, onSelectSlot, onViewCourt, onBack }) {
  const minDate = todayString();
  const areaOf = court => court.area || court.address.split(',').pop().trim();
  const filtered = courts.filter(court => (!search.name || `${court.name} ${court.type} ${court.address}`.toLowerCase().includes(search.name.toLowerCase())) && (search.type === 'all' || court.type === search.type) && (search.area === 'all' || areaOf(court) === search.area));
  const types = [...new Set(courts.map(court => court.type))];
  const areas = [...new Set(courts.map(areaOf))];
  return <div><PageHeading eyebrow="Tra cứu sân" title="Tìm sân & lịch trống" description="Tìm theo môn thể thao, khu vực và ngày chơi, xem trạng thái, khung giờ và giá." actions={<button className="btn btn-outline" onClick={onBack}>Về trang chủ</button>} /><article className="card filter-card"><div className="field-grid three"><label className="field"><span className="field-label">Môn thể thao</span><select className="field-control" value={search.type} onChange={event => onSearchChange({ type: event.target.value })}><option value="all">Tất cả môn thể thao</option>{types.map(type => <option key={type} value={type}>{type}</option>)}</select></label><label className="field"><span className="field-label">Khu vực</span><select className="field-control" value={search.area} onChange={event => onSearchChange({ area: event.target.value })}><option value="all">Tất cả khu vực</option>{areas.map(area => <option key={area} value={area}>{area}</option>)}</select></label><label className="field"><span className="field-label">Ngày chơi</span><input className="field-control" type="date" min={minDate} value={search.date} onChange={event => onSearchChange({ date: event.target.value })} /></label><div className="filter-actions"><button className="btn btn-primary btn-full" onClick={onApply}>Áp dụng bộ lọc</button></div></div></article><div className="section-heading-row"><div><div className="eyebrow">Danh sách sân</div><h2 className="section-title">{filtered.length} sân phù hợp</h2></div><p className="field-help">Sân bảo trì không nhận đơn mới.</p></div>{filtered.length ? <div className="court-grid">{filtered.map(court => <CourtCard key={court.id} court={court} date={search.date} bookings={bookings} onSelectSlot={onSelectSlot} onView={onViewCourt} />)}</div> : <EmptyState title="Không tìm thấy sân phù hợp" detail="Hãy thử đổi môn thể thao, khu vực hoặc ngày chơi." />}</div>;
}
