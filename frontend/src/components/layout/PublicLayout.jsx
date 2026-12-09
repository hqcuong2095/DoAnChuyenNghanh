import React from 'react';
import { Brand } from '../common';
import { navByRole, roleMeta } from '../../store/data';

const pageTitles = {
  dashboard: 'Trang chủ',
  search: 'Tìm sân & lịch trống',
  booking: 'Đặt sân',
  bookings: 'Lịch sử đặt sân',
  profile: 'Thông tin cá nhân',
  'admin-orders': 'Quản lý đơn đặt sân',
  'admin-courts': 'Quản lý sân, khung giờ & bảng giá',
  'admin-accounts': 'Quản lý tài khoản & phân quyền',
  'admin-reports': 'Thống kê & báo cáo'
};

export function PublicFooter({ onSearch, onViewBookings, onAuth }) {
  return <section className="public-footer" aria-label="Thông tin và liên kết SanVIP">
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
        <nav className="public-footer-column" aria-labelledby="public-footer-nav-title">
          <h2 id="public-footer-nav-title">Dành cho người chơi</h2>
          <button type="button" onClick={onSearch}>Tìm sân & lịch trống</button>
          <button type="button" onClick={onSearch}>Đặt sân</button>
          <button type="button" onClick={onViewBookings || onAuth}>Lịch sử đặt sân</button>
        </nav>
      </div>
      <div className="public-footer-bottom"><span>© {new Date().getFullYear()} SanVIP. Bảo lưu mọi quyền.</span></div>
    </div>
  </section>;
}

export function PublicShell({ children, onSearch, onLogin, onRegister, onHome, showFooter = false }) {
  return <div className="public-shell"><header className="public-topbar"><Brand onClick={onHome} /><nav className="public-nav" aria-label="Điều hướng công khai"><button className="public-nav-link" onClick={onSearch}>Tìm sân & lịch trống</button><button className="btn btn-outline btn-sm" onClick={onLogin}>Đăng nhập</button><button className="btn btn-primary btn-sm" onClick={onRegister}>Đăng ký</button></nav></header><main>{children}</main>{showFooter && <PublicFooter onSearch={onSearch} onViewBookings={onLogin} onAuth={onLogin} />}</div>;
}

export function NotificationCenter({ notifications, onNavigate }) {
  const [open, setOpen] = React.useState(false);
  const [readIds, setReadIds] = React.useState([]);
  const container = React.useRef(null);
  const unread = notifications.filter(item => !readIds.includes(item.id));

  React.useEffect(() => {
    const validReadIds = readIds.filter(id => notifications.some(item => item.id === id));
    if (validReadIds.length !== readIds.length) setReadIds(validReadIds);
  }, [notifications, readIds]);

  React.useEffect(() => {
    const handleOutsideClick = event => { if (container.current && !container.current.contains(event.target)) setOpen(false); };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const markAllRead = () => setReadIds(notifications.map(item => item.id));
  const openNotification = notification => {
    setReadIds(previous => [...new Set([...previous, notification.id])]);
    setOpen(false);
    if (notification.page) onNavigate(notification.page);
  };

  return <div className="notification-center" ref={container}>
    <button type="button" className={`notification-trigger ${open ? 'is-open' : ''}`} aria-label={`Thông báo${unread.length ? `, ${unread.length} chưa đọc` : ''}`} aria-expanded={open} onClick={() => setOpen(value => !value)}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></svg>
      {unread.length > 0 && <span className="notification-count">{unread.length > 9 ? '9+' : unread.length}</span>}
    </button>
    {open && <div className="notification-popover" role="dialog" aria-label="Thông báo">
      <div className="notification-popover-heading"><div><strong>Thông báo</strong><span>{unread.length ? `${unread.length} thông báo chưa đọc` : 'Bạn đã xem hết thông báo'}</span></div>{unread.length > 0 && <button type="button" className="notification-mark-read" onClick={markAllRead}>Đánh dấu đã đọc</button>}</div>
      <div className="notification-list">{notifications.length ? notifications.map(notification => <button type="button" key={notification.id} className={`notification-item ${readIds.includes(notification.id) ? '' : 'is-unread'}`} onClick={() => openNotification(notification)}><span className={`notification-item-icon ${notification.tone || ''}`}>{notification.icon || '•'}</span><span className="notification-item-copy"><strong>{notification.title}</strong><span>{notification.detail}</span></span>{!readIds.includes(notification.id) && <i aria-label="Chưa đọc" />}</button>) : <div className="notification-empty"><span className="notification-empty-icon">✓</span><strong>Không có thông báo mới</strong><span>Mọi thứ đang được cập nhật.</span></div>}</div>
    </div>}
  </div>;
}

export function AppShell({ state, account, role, notifications, children, onNavigate, onLogout, onSupport, fullWidth }) {
  const initials = account.name.split(' ').map(part => part[0]).slice(-2).join('').toUpperCase();
  const profile = React.useRef(null);
  return <div className="app-shell app-shell-topnav"><main className="main-content"><header className="topbar topbar-auth"><div className="auth-topbar-row"><Brand onClick={() => onNavigate(role === 'admin' ? 'customer-home' : 'dashboard')} /><nav className="topnav" aria-label="Điều hướng chính">{navByRole[role].filter(item => !item.section).map(item => <button type="button" key={item.id} className={`nav-item ${state.page === item.id ? 'active' : ''}`} aria-current={state.page === item.id ? 'page' : undefined} onClick={() => { profile.current.open = false; onNavigate(item.id); }}><span className="nav-icon" aria-hidden="true">{item.icon}</span><span>{item.label}</span></button>)}</nav><div className="topbar-actions"><span className="scope-chip">{roleMeta[role].label}</span><NotificationCenter notifications={notifications} onNavigate={onNavigate} /><details className="profile-menu-wrap" ref={profile}><summary className="topbar-account topbar-profile-trigger" aria-label={`Hồ sơ của ${account.name}`}><span className="avatar avatar-green" aria-hidden="true">{initials}</span><span className="topbar-profile-name">{account.name}</span></summary><div className="profile-menu"><div className="profile-menu-copy"><strong>{account.name}</strong><span>{roleMeta[role].label}</span></div><button type="button" className={`profile-menu-link ${state.page === 'profile' ? 'active' : ''}`} onClick={() => { profile.current.open = false; onNavigate('profile'); }}><span className="profile-menu-icon" aria-hidden="true">◉</span><span>Thông tin cá nhân</span></button><button type="button" className="profile-menu-link" onClick={() => { profile.current.open = false; onSupport(); }}><span className="profile-menu-icon" aria-hidden="true">?</span><span>Gửi yêu cầu hỗ trợ</span></button><button type="button" className="profile-menu-action" onClick={onLogout}>Đăng xuất</button></div></details></div></div></header>{!fullWidth && <div className="breadcrumb-wrap"><div className="breadcrumb"><span>SanVIP</span><span className="breadcrumb-divider">/</span><strong>{pageTitles[state.page] || 'Trang chủ'}</strong></div></div>}<section className={fullWidth ? 'customer-home-content' : 'page-content'} id="pageRoot">{children}</section></main></div>;
}

