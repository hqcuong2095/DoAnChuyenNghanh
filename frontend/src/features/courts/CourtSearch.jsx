import React from 'react';
import { EmptyState } from '../../components/common';
import CourtIcon from '../../components/common/CourtIcon';
import { todayString } from '../../store/data';
import { formatDate, getAvailableCourtSlots, money } from '../../utils';
import { getCourtPhoto } from './courtPhotos';

const shortSportName = type => {
  if (!type) return 'Khác';
  if (type.toLowerCase().includes('cầu lông')) return 'Cầu lông';
  if (type.toLowerCase().includes('bóng đá')) return 'Bóng đá';
  if (type.toLowerCase().includes('bóng rổ')) return 'Bóng rổ';
  if (type.toLowerCase().includes('tennis')) return 'Tennis';
  return type;
};

export function CourtCard({ court, date, bookings, onView, variant = 'default', publicMode = false }) {
  const maintenance = court.status !== 'ACTIVE';
  const freeSlots = getAvailableCourtSlots(court, date, bookings);
  const isHomeCard = variant === 'home';
  const photo = getCourtPhoto(court.id);
  const minimumPrice = court.slots.length ? Math.min(...court.slots.map(slot => slot.price)) : null;
  return <article className={`card court-card ${isHomeCard ? 'court-card-home' : ''}`}>
    <div className={`court-visual${photo ? ' has-photo' : ''}${maintenance ? ' maintenance' : ''}`}>
      {photo && <img className="court-card-photo" src={photo} alt="" loading="lazy" decoding="async" />}
      <span className="court-chip">{isHomeCard ? shortSportName(court.type) : court.type}</span>
      {isHomeCard && <span className="court-image-badge">{maintenance ? 'Bảo trì' : court.id === 'court-4' ? '★ 5.0' : '★ Mới'}</span>}
      {!isHomeCard && <span className={`court-search-status status ${maintenance ? 'status-danger' : 'status-success'}`}>{maintenance ? 'Bảo trì' : 'Hoạt động'}</span>}
    </div>
    <div className="court-body">
      <div className="court-title-row">
        <div>
          <h3 className="court-title">{court.name}</h3>
          <p className="court-meta">{isHomeCard ? `⌖ ${court.address}` : <><CourtIcon name="pin" /><span>{court.address}</span></>}</p>
        </div>
      </div>
      {!isHomeCard && <div className={`court-availability${maintenance || !freeSlots.length ? ' is-muted' : ''}`}>
        <span className="availability-dot" aria-hidden="true" />
        <strong>{maintenance ? 'Tạm ngừng nhận đơn' : `${freeSlots.length}/${court.slots.length} khung giờ còn trống`}</strong>
        {!maintenance && court.slots.length > 0 && (
          <progress className="court-slot-progress" value={freeSlots.length} max={court.slots.length} aria-hidden="true" />
        )}
      </div>}
      <div className="court-footer">
        {isHomeCard ? (
          <strong className="court-card-price">{minimumPrice === null ? 'Chưa có giá' : `Từ ${money(minimumPrice)} / khung giờ`}</strong>
        ) : (
          <div className="court-search-price">
            {minimumPrice === null ? <span>Chưa có giá thuê</span> : <><span>Từ</span><strong className="court-card-price">{money(minimumPrice)}</strong><span>/ khung giờ</span></>}
          </div>
        )}
        <button type="button" className="btn btn-primary btn-sm" onClick={() => onView(court)}>
          {isHomeCard ? (publicMode ? 'Xem sân' : 'Đặt sân') : 'Chi tiết'} <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  </article>;
}

export function filterCourts(courts, bookings, { type, date, slotTime }) {
  return courts.filter(court => (type === 'all' || court.type === type) &&
    (!slotTime || getAvailableCourtSlots(court, date, bookings).some(slot => slot.start === slotTime)));
}

export function CourtTimeOptions({ courts }) {
  const startTimes = [...new Set(courts.flatMap(court => court.slots.map(slot => slot.start)))].sort();
  return <>
    <option value="">Tất cả khung giờ</option>
    {startTimes.map(time => <option key={time} value={time}>{time}</option>)}
  </>;
}

export default function CourtSearch({ courts, bookings, search, onSearchChange, onApply, onViewCourt }) {
  const minDate = todayString();
  const filtered = filterCourts(courts, bookings, search);
  const types = [...new Set(courts.map(court => court.type))];

  return <div className="court-search-page">
    <header className="search-page-hero">
      <h1>Tìm sân &amp; lịch trống</h1>
      <p>Chọn loại sân, ngày chơi và giờ bắt đầu để xem sân còn trống.</p>
    </header>
    <article className="card filter-card search-filter-card">
      <div className="field-grid three">
        <label className="field">
          <span className="field-label">Loại sân</span>
          <span className="search-filter-control">
            <CourtIcon name="football" />
            <select className="field-control" value={search.type} onChange={event => onSearchChange({ type: event.target.value })}>
              <option value="all">Tất cả loại sân</option>
              {types.map(type => <option key={type} value={type}>{type}</option>)}
            </select>
          </span>
        </label>
        <label className="field">
          <span className="field-label">Ngày chơi</span>
          <span className="search-filter-control">
            <CourtIcon name="calendar" />
            <input className="field-control" type="date" min={minDate} value={search.date} onChange={event => onSearchChange({ date: event.target.value })} />
          </span>
        </label>
        <label className="field">
          <span className="field-label">Giờ bắt đầu</span>
          <span className="search-filter-control">
            <CourtIcon name="clock" />
            <select className="field-control" value={search.slotTime} onChange={event => onSearchChange({ slotTime: event.target.value })}>
              <CourtTimeOptions courts={courts} />
            </select>
          </span>
        </label>
        <div className="filter-actions">
          <button type="button" className="btn btn-primary btn-full" onClick={onApply}>
            <CourtIcon name="filter" />Áp dụng bộ lọc
          </button>
        </div>
      </div>
    </article>
    <div className="search-results-heading">
      <h2 className="section-title">{filtered.length} sân phù hợp</h2>
      <div className="search-results-date"><CourtIcon name="calendar" />Ngày {formatDate(search.date)}</div>
    </div>
    {filtered.length ? <div className="court-grid">{filtered.map(court => <CourtCard key={court.id} court={court} date={search.date} bookings={bookings} onView={onViewCourt} />)}</div> : <EmptyState title="Không tìm thấy sân phù hợp" detail="Hãy thử đổi loại sân, ngày chơi hoặc giờ bắt đầu." />}
  </div>;
}
