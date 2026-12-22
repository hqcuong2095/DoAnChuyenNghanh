import React from 'react';
import CourtIcon from '../components/common/CourtIcon';
import { CourtCard, CourtTimeOptions, filterCourts } from '../features/courts/CourtSearch';
import { todayString } from '../store/data';

function HomeSearchField({ label, icon, children }) {
  return <label className="home-search-field">
    <CourtIcon name={icon} />
    <span className="home-search-field-copy"><span>{label}</span>{children}</span>
  </label>;
}

export function HomePage({
  courts = [],
  bookings = [],
  date,
  search,
  onSearchChange,
  onSearch,
  publicMode = false,
  onViewCourt
}) {
  const [courtsExpanded, setCourtsExpanded] = React.useState(false);
  const [sortOrder, setSortOrder] = React.useState('recommended');
  const previewLimit = 6;
  const searchValues = search || { type: 'all', slotTime: '', date: date || todayString() };
  const searchDate = searchValues.date || todayString();
  const types = [...new Set(courts.map(court => court.type).filter(Boolean))];
  const activeType = searchValues.type || 'all';
  const filteredCourts = filterCourts(courts, bookings, { ...searchValues, type: activeType, date: searchDate });
  if (sortOrder !== 'recommended') {
    const direction = sortOrder === 'price-high' ? -1 : 1;
    const priceByCourt = new Map(filteredCourts.map(court => [court.id, Math.min(...court.slots.map(slot => slot.price))]));
    filteredCourts.sort((a, b) => {
      const priceA = priceByCourt.get(a.id);
      const priceB = priceByCourt.get(b.id);
      if (priceA === priceB) return 0;
      if (!Number.isFinite(priceA)) return 1;
      if (!Number.isFinite(priceB)) return -1;
      return direction * (priceA - priceB);
    });
  }
  const visibleCourts = courtsExpanded ? filteredCourts : filteredCourts.slice(0, previewLimit);

  const updateSearch = changes => onSearchChange?.(changes);
  const submitSearch = event => {
    event.preventDefault();
    onSearch?.();
  };

  return (
    <div className={`home-page ${publicMode ? 'home-page-public' : 'home-page-auth'}`}>
      <section className="home-hero">
        <div className="home-hero-copy">
          <span className="home-hero-kicker">NƠI MỌI TRẬN ĐẤU BẮT ĐẦU</span>
          <h1>Tìm sân dễ dàng.<br /><span>Ra sân hết mình.</span></h1>
          <p>Sân tốt, giờ đẹp, đồng đội sẵn sàng.</p>
        </div>
      </section>

      <form className="home-search-card" onSubmit={submitSearch}>
        <HomeSearchField label="Loại sân" icon="football">
          <select value={activeType} onChange={event => updateSearch({ type: event.target.value })}>
            <option value="all">Tất cả loại sân</option>
            {types.map(type => <option key={type} value={type}>{type}</option>)}
          </select>
        </HomeSearchField>
        <HomeSearchField label="Ngày ra sân" icon="calendar">
          <input type="date" min={todayString()} value={searchDate} onChange={event => updateSearch({ date: event.target.value })} />
        </HomeSearchField>
        <HomeSearchField label="Giờ bắt đầu" icon="clock">
          <select value={searchValues.slotTime} onChange={event => updateSearch({ slotTime: event.target.value })}>
            <CourtTimeOptions courts={courts} />
          </select>
        </HomeSearchField>
        <button type="submit" className="btn btn-primary home-search-submit"><CourtIcon name="search" />Tìm sân</button>
      </form>

      <section className="home-content">
        <div className="home-section-heading">
          <div>
            <div className="home-section-title"><h2>Sân nổi bật gần bạn</h2><span className="home-court-count">{filteredCourts.length} sân</span></div>
            <p>Chọn một điểm hẹn. Bắt đầu một trận đấu đáng nhớ.</p>
          </div>
          <div className="home-results-actions">
            {filteredCourts.length > previewLimit && (
              <button type="button" className="link-button home-expand-link" aria-expanded={courtsExpanded} aria-controls="home-court-grid" onClick={() => setCourtsExpanded(expanded => !expanded)}>
                {courtsExpanded ? 'Thu gọn' : 'Xem tất cả'} <span aria-hidden="true">{courtsExpanded ? '↑' : '→'}</span>
              </button>
            )}
            <label className="home-results-sort">
              <span>Sắp xếp:</span>
              <select value={sortOrder} onChange={event => setSortOrder(event.target.value)}>
                <option value="recommended">Đề xuất cho bạn</option>
                <option value="price-low">Giá thấp đến cao</option>
                <option value="price-high">Giá cao đến thấp</option>
              </select>
            </label>
          </div>
        </div>

        {visibleCourts.length ? (
          <div className="court-grid home-court-grid" id="home-court-grid">
            {visibleCourts.map(court => <CourtCard key={court.id} court={court} date={searchDate} bookings={bookings} onView={onViewCourt} variant="home" publicMode={publicMode} />)}
          </div>
        ) : (
          <div className="home-empty-state">Chưa có sân phù hợp với bộ lọc hiện tại.</div>
        )}
      </section>
    </div>
  );
}
