import React from 'react';
import { EmptyState, MetricCard, PageHeading } from '../components/common';
import CourtIcon from '../components/common/CourtIcon';
import AdminHeading from '../features/admin/AdminHeading';
import { buildAdminReport, defaultReportFilters } from '../features/admin/adminReport';
import { formatDate, money } from '../utils';

export default function Dashboard({ role, account, bookings, courts, transactions, onNavigate }) {
  if (role === 'admin') {
    const pending = bookings.filter(booking => booking.status === 'CHO_XAC_NHAN')
      .sort((first, second) => (first.createdAt || '').localeCompare(second.createdAt || ''));
    const unpaid = bookings.filter(booking => booking.paymentStatus !== 'DA_THANH_TOAN' && ['CHO_XAC_NHAN', 'DA_XAC_NHAN'].includes(booking.status));
    const report = buildAdminReport({ bookings, transactions, courts, filters: defaultReportFilters() });
    const shortcuts = [
      ['admin-courts', 'football', 'Quản lý sân', 'Khung giờ, giá thuê và bảo trì'],
      ['admin-accounts', 'user', 'Tài khoản & phân quyền', 'Quản trị viên và khách hàng'],
      ['admin-reports', 'chart', 'Thống kê & báo cáo', 'Doanh thu và lượt đặt theo sân']
    ];
    const openOrders = filter => onNavigate('admin-orders', { orderFilter: filter });
    return <div className="admin-page">
      <AdminHeading icon="grid" title="Tổng quan quản trị"
        description={`Chào ${account.name}. Theo dõi đơn đặt sân, thanh toán và tình trạng sân.`}
        actions={<button className="btn btn-primary" onClick={() => openOrders('all')}>Quản lý đơn <span aria-hidden="true">→</span></button>} />
      <section className="admin-metrics" aria-label="Chỉ số quản trị">
        <MetricCard icon={<CourtIcon name="clock" />} label="Chờ xác nhận" value={pending.length} detail="Đơn cần xử lý" tone={pending.length ? 'warning' : ''} />
        <MetricCard icon={<CourtIcon name="wallet" />} label="Chưa thanh toán" value={unpaid.length} detail={money(unpaid.reduce((sum, booking) => sum + Number(booking.total || 0), 0))} />
        <MetricCard icon={<CourtIcon name="chart" />} label="Doanh thu tháng" value={money(report.revenue)} detail={report.label} />
        <MetricCard icon={<CourtIcon name="football" />} label="Sân hoạt động" value={`${courts.filter(court => court.status === 'ACTIVE').length}/${courts.length}`} detail="Sân đang nhận đặt" />
      </section>
      <div className="admin-split">
        <section className="admin-panel">
          <header className="admin-toolbar">
            <div><h2>Đơn chờ xác nhận</h2><p>{pending.length} đơn đang chờ phản hồi</p></div>
            {pending.length > 0 && <button className="btn btn-outline btn-sm" onClick={() => openOrders('CHO_XAC_NHAN')}>Xử lý đơn chờ <span aria-hidden="true">→</span></button>}
          </header>
          {pending.length ? <ul className="admin-queue">{pending.slice(0, 5).map(booking => {
            const court = courts.find(item => item.id === booking.courtId);
            const slot = court?.slots.find(item => item.id === booking.slotId);
            return <li key={booking.id}>
              <span className="admin-record-icon"><CourtIcon name="calendar" /></span>
              <div><strong>{court?.name || 'Sân đã đặt'}</strong><small>{booking.id} · {formatDate(booking.date)}{slot?.label && ` · ${slot.label}`}</small></div>
              <strong>{money(booking.total)}</strong>
            </li>;
          })}</ul> : <EmptyState title="Không có đơn chờ"
            detail="Đơn mới sẽ xuất hiện ở đây." icon={<CourtIcon name="calendar" />} />}
        </section>
        <section className="admin-panel">
          <header className="admin-toolbar"><h2>Truy cập nhanh</h2></header>
          <div className="admin-shortcuts">{shortcuts.map(([page, icon, title, description]) =>
            <button key={page} className="admin-shortcut" onClick={() => onNavigate(page)}>
              <span className="admin-record-icon"><CourtIcon name={icon} /></span>
              <span><strong>{title}</strong><small>{description}</small></span><span aria-hidden="true">→</span>
            </button>)}
          </div>
        </section>
      </div>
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
