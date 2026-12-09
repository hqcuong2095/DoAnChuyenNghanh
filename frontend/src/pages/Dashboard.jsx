import React from 'react';
import { MetricCard, PageHeading } from '../components/common';
import { money, validForReport } from '../utils';

export default function Dashboard({ role, account, bookings, courts, transactions, onNavigate }) {
  if (role === 'admin') {
    const pending = bookings.filter(booking => booking.status === 'CHO_XAC_NHAN').length;
    const revenue = bookings.filter(booking => validForReport(booking) && transactions.some(transaction => transaction.bookingId === booking.id)).reduce((sum, booking) => sum + booking.total, 0);
    return <div>
      <PageHeading eyebrow="Không gian quản trị" title={`Chào ${account.name}, hôm nay cần xử lý gì?`} description="Theo dõi đơn chờ, thanh toán, danh mục sân và báo cáo trong một nơi." actions={<><button className="btn btn-primary" onClick={() => onNavigate('admin-orders')}>Xử lý đơn chờ</button><button className="btn btn-outline" onClick={() => onNavigate('customer-home')}>Xem trang khách hàng</button></>} />
      <section className="metric-grid">
        <MetricCard icon="▤" label="Đơn chờ xác nhận" value={pending} detail="Cần phản hồi khách hàng" tone={pending ? 'warning' : ''} />
        <MetricCard icon="₫" label="Doanh thu hợp lệ" value={money(revenue)} detail="Đơn đã thanh toán" />
        <MetricCard icon="◈" label="Sân hoạt động" value={`${courts.filter(court => court.status === 'ACTIVE').length}/${courts.length}`} detail="Sân bảo trì không nhận đơn" />
        <MetricCard icon="◒" label="Vai trò hệ thống" value="02" detail="Khách hàng và Quản trị viên" tone="neutral" />
      </section>
      <div className="dashboard-grid"><article className="card card-pad"><div className="card-heading"><div><div className="eyebrow">Thao tác nhanh</div><h2 className="card-title">Quản trị theo báo cáo</h2></div></div><div className="quick-actions"><button className="quick-action" onClick={() => onNavigate('admin-orders')}><strong>Đơn đặt sân</strong><span>Xác nhận, từ chối, hủy, hoàn thành</span></button><button className="quick-action" onClick={() => onNavigate('admin-courts')}><strong>Danh mục sân</strong><span>Khung giờ, giá và bảo trì</span></button><button className="quick-action" onClick={() => onNavigate('admin-reports')}><strong>Báo cáo</strong><span>Doanh thu và lượt đặt hợp lệ</span></button></div></article></div>
    </div>;
  }

  const mine = bookings.filter(booking => booking.customerId === account.id);
  const upcoming = mine.filter(booking => ['CHO_XAC_NHAN', 'DA_XAC_NHAN'].includes(booking.status));
  const unpaid = mine.filter(booking => booking.paymentStatus !== 'DA_THANH_TOAN' && !['DA_HUY', 'TU_CHOI'].includes(booking.status));
  return <div>
    <PageHeading eyebrow="Không gian của tôi" title={`Chào ${account.name}, hôm nay bạn muốn chơi gì?`} description="Tìm sân, kiểm tra lịch trống và theo dõi toàn bộ đơn của bạn trong một nơi." actions={<button className="btn btn-primary" onClick={() => onNavigate('search')}>Tìm sân ngay</button>} />
    <section className="hero-search"><div><div className="eyebrow">Tra cứu nhanh</div><h2>Chọn sân còn trống theo đúng ngày bạn cần.</h2><p>Giá được tính theo sân và khung giờ tại thời điểm tạo đơn. Sân bảo trì sẽ không nhận đơn mới.</p></div><div className="search-hints"><span>Không đặt trùng lịch</span><span>Thanh toán 100%</span><span>Hủy trước 2 giờ</span></div></section>
    <section className="metric-grid"><MetricCard icon="▤" label="Đơn đang xử lý" value={upcoming.length} detail="Chờ xác nhận hoặc đã xác nhận" /><MetricCard icon="₫" label="Chưa thanh toán" value={money(unpaid.reduce((sum, booking) => sum + booking.total, 0))} detail={`${unpaid.length} đơn cần thanh toán`} tone={unpaid.length ? 'warning' : ''} /><MetricCard icon="⌕" label="Sân đang hoạt động" value={courts.filter(court => court.status === 'ACTIVE').length} detail="Có thể tra cứu và đặt" /><MetricCard icon="◒" label="Lịch đã hoàn thành" value={mine.filter(booking => booking.status === 'HOAN_THANH').length} detail="Lịch sử sử dụng sân" tone="neutral" /></section>
    <article className="card card-pad"><div className="card-heading"><div><div className="eyebrow">Thao tác nhanh</div><h2 className="card-title">Bắt đầu từ đâu?</h2></div></div><div className="quick-actions"><button className="quick-action" onClick={() => onNavigate('search')}><strong>Tìm sân & lịch trống</strong><span>Xem sân, giờ và giá</span></button><button className="quick-action" onClick={() => onNavigate('bookings')}><strong>Lịch sử đặt sân</strong><span>Theo dõi trạng thái đơn</span></button><button className="quick-action" onClick={() => onNavigate('profile')}><strong>Thông tin cá nhân</strong><span>Cập nhật hồ sơ và mật khẩu</span></button></div></article>
  </div>;
}
