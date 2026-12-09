import React from 'react';
import { CourtCard } from '../features/fields/CourtSearch';

export function HomePage({ courts, bookings, date, onSearch, onAuth, onViewBookings, onViewCourt }) {
  const [courtsExpanded, setCourtsExpanded] = React.useState(false);
  const previewLimit = 6;
  const visibleCourts = courtsExpanded ? courts : courts.slice(0, previewLimit);

  return (
    <>
      <section className="public-hero">
        <div className="public-hero-copy">
          <span className="eyebrow">Website đặt sân thể thao</span>
          <h1>Tìm sân rõ ràng, đặt lịch đúng giờ.</h1>
          <p>{onViewBookings
            ? 'Tìm sân, xem giá và chọn khung giờ còn trống. Bạn có thể theo dõi các đơn của mình trong lịch sử đặt sân.'
            : 'Tra cứu sân, xem khung giờ còn trống và giá thuê trước khi đăng nhập. Khi muốn tạo đơn, bạn chỉ cần đăng nhập tài khoản khách hàng.'}</p>
          <div className="public-hero-actions">
            <button type="button" className="btn btn-primary" onClick={onSearch}>Tìm sân & xem lịch trống</button>
            <button type="button" className="btn btn-light" onClick={onViewBookings || onAuth}>
              {onViewBookings ? 'Lịch sử đặt sân' : 'Đăng nhập để đặt sân'}
            </button>
          </div>
          <div className="search-hints"><span>Không đặt trùng lịch</span><span>Thanh toán 100%</span><span>Hủy trước 2 giờ</span></div>
        </div>
      </section>
      <section className="public-section">
        <div className="public-section-heading">
          <div>
            <span className="eyebrow">Xem nhanh danh mục</span>
            <h2>Sân và khung giờ đang có</h2>
            <p>Khung giờ đã đặt được hiển thị rõ ràng; sân bảo trì không nhận đơn mới.</p>
          </div>
          {courts.length > previewLimit && (
            <button type="button" className="link-button public-catalog-link"
              aria-expanded={courtsExpanded} aria-controls="home-court-grid"
              onClick={() => setCourtsExpanded(expanded => !expanded)}>
              {courtsExpanded ? 'Thu gọn' : 'Mở rộng'} <span aria-hidden="true">{courtsExpanded ? '↑' : '↓'}</span>
            </button>
          )}
        </div>
        <div className="court-grid" id="home-court-grid">
          {visibleCourts.map(court => <CourtCard key={court.id} court={court} date={date} bookings={bookings} onView={onViewCourt} />)}
        </div>
      </section>
      <section className="public-footer" aria-label="Thông tin và liên kết SanVIP">
        <div className="public-footer-inner">
          <div className="public-footer-grid">
            <div className="public-footer-about">
              <div className="public-footer-brand"><span className="public-footer-brand-mark">VIP</span><strong>SanVIP</strong></div>
              <p>Nền tảng công nghệ quản lý và đặt sân thể thao trực tuyến, giúp bạn chủ động hóa lịch đặt sân, kiểm soát đơn và tìm sân phù hợp nhanh hơn.</p>
              <div className="public-footer-contacts">
                <a className="public-contact-item" href="tel:0812288111"><span className="public-contact-icon" aria-hidden="true">☎</span><span><strong>081 22 88 111</strong><small>Hỗ trợ 7:00 – 22:30 mỗi ngày</small></span></a>
                <a className="public-contact-item" href="mailto:support@datsan247.vn"><span className="public-contact-icon" aria-hidden="true">✉</span><strong>support@datsan247.vn</strong></a>
                <div className="public-contact-item"><span className="public-contact-icon" aria-hidden="true">⌖</span><span>Tầng 8, Tòa nhà Thể Thao, 123 Lê Văn Lương, Hà Nội</span></div>
              </div>
            </div>
            <nav className="public-footer-column" aria-labelledby="home-footer-nav-title">
              <h2 id="home-footer-nav-title">Dành cho người chơi</h2>
              <button type="button" onClick={onSearch}>Tìm sân & lịch trống</button>
              <button type="button" onClick={onSearch}>Đặt sân</button>
              <button type="button" onClick={onViewBookings || onAuth}>Lịch sử đặt sân</button>
            </nav>
          </div>
          <div className="public-footer-bottom"><span>© {new Date().getFullYear()} SanVIP. Bảo lưu mọi quyền.</span></div>
        </div>
      </section>
    </>
  );
}
