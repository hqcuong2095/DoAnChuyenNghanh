import React from 'react';
import { Brand } from '../common';
import CourtIcon from '../common/CourtIcon';
import { navByRole, roleMeta } from '../../store/data';

const pageTitles = {
  dashboard: 'Trang chủ',
  search: 'Tìm sân & lịch trống',
  booking: 'Tạo đơn đặt sân',
  bookings: 'Lịch sử đặt sân',
  profile: 'Thông tin cá nhân',
  'admin-orders': 'Quản lý đơn đặt sân',
  'admin-courts': 'Quản lý sân',
  'admin-accounts': 'Tài khoản & phân quyền',
  'admin-reports': 'Thống kê & báo cáo'
};

function LayoutIcon({ name }) {
  const paths = {
    home: <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z" />,
    explore: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v4M17 3v4M3 10h18M8 14h3M8 17h3" /></>,
    booking: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v4M17 3v4M3 10h18M12 13v5m-2.5-2.5h5" /></>,
    wallet: <><rect x="3" y="6" width="18" height="15" rx="2" /><path d="M3 10h18M15 15h6M6 6V4h12" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    shield: <><path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10Z" /><path d="m9 12 2 2 4-4" /></>,
    user: <><circle cx="12" cy="8" r="3.5" /><path d="M5 21v-2a7 7 0 0 1 14 0v2" /></>,
    support: <><path d="M4 14v-3a8 8 0 0 1 16 0v3M4 14h3v5H5a2 2 0 0 1-2-2v-1a2 2 0 0 1 1-2ZM20 14h-3v5h2a2 2 0 0 0 2-2v-1a2 2 0 0 0-1-2ZM17 19a5 5 0 0 1-5 3h-2" /></>
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

const customerSidebarItems = [
  { page: 'dashboard', icon: 'home', label: 'Tổng quan', public: true },
  { page: 'search', icon: 'explore', label: 'Tìm sân và lịch trống', public: true },
  { page: 'booking', icon: 'booking', label: 'Tạo đơn đặt sân' },
  { page: 'bookings', icon: 'calendar', label: 'Lịch sử đặt sân' }
];

function CustomerSidebar({ open, activePage, onNavigate, onLogin }) {
  function renderItem({ page, icon, label, public: publicPage }) {
    const requiresLogin = Boolean(onLogin && !publicPage);
    const active = activePage === page;
    return <button type="button" key={page} className={`nav-item${active ? ' active' : ''}`}
      aria-current={active ? 'page' : undefined} aria-label={requiresLogin ? `${label} (cần đăng nhập)` : undefined}
      onClick={requiresLogin ? onLogin : () => onNavigate(page)}>
      <span className="nav-icon"><LayoutIcon name={icon} /></span><span>{label}</span>
    </button>;
  }

  const supportContent = <><LayoutIcon name="support" /><span>Trung tâm hỗ trợ</span><span aria-hidden="true">→</span></>;
  return <aside className={`sidebar sidebar-home sidebar-home-customer${open ? ' open' : ''}`} aria-label="Điều hướng SanVIP">
    <Brand onClick={() => onNavigate('dashboard')} />
    <nav className="sidebar-nav" aria-label="Điều hướng chính">
      <div className="nav-section-label">Không gian của bạn</div>
      {customerSidebarItems.map(renderItem)}
      <div className="customer-nav-divider" />
      <div className="nav-section-label">Quản lý</div>
      {renderItem({ page: 'profile', icon: 'user', label: 'Tài khoản cá nhân' })}
    </nav>
    <div className="customer-sidebar-bottom">
      <div className="customer-owner-card">
        <svg className="customer-owner-ball" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="5" aria-hidden="true"><circle cx="50" cy="50" r="45" /><path d="m50 27 20 14-7 23H37l-7-23 20-14ZM50 27V5M30 41 10 32M70 41l20-9M37 64 24 87M63 64l13 23" /></svg>
        <span className="customer-owner-sparkle" aria-hidden="true">✧</span>
        <strong>Bạn là chủ sân?</strong>
        <p>Quản lý dễ dàng.<br />Kết nối nhiều người chơi hơn.</p>
        <a href={`mailto:${SUPPORT_EMAIL}?subject=Hop%20tac%20chu%20san`}>Khám phá ngay <span aria-hidden="true">→</span></a>
      </div>
      <a className="customer-support-link" href={`mailto:${SUPPORT_EMAIL}`}>{supportContent}</a>
    </div>
    <div className="sidebar-copyright">© {new Date().getFullYear()} SanVIP</div>
  </aside>;
}

const SUPPORT_EMAIL = 'support@sanvip.vn';

const footerBenefits = [
  { icon: 'clock', title: 'Đặt sân dễ dàng', detail: 'Vài chạm là sẵn sàng ra sân' },
  { icon: 'shield', title: 'Thông tin minh bạch', detail: 'Giá thuê rõ ràng, không phát sinh' },
  { icon: 'calendar', title: 'Chủ động lịch chơi', detail: 'Chọn khung giờ phù hợp với bạn' },
  { icon: 'wallet', title: 'Thanh toán tại sân', detail: 'An tâm đặt trước, trả sau' }
];

function SiteFooter() {
  return <footer className="site-footer" role="contentinfo" aria-label="Lợi ích và hỗ trợ SanVIP">
    <ul className="public-benefits-grid" role="list">
      {footerBenefits.map(({ icon, title, detail }) => (
        <li className="public-benefit" key={title}>
          <span className="public-benefit-icon"><LayoutIcon name={icon} /></span>
          <div><strong>{title}</strong><p>{detail}</p></div>
        </li>
      ))}
    </ul>
    <div className="site-footer-bottom">
      <span>SanVIP – Một điểm hẹn, vạn đam mê.</span>
      <a href={`mailto:${SUPPORT_EMAIL}`}><LayoutIcon name="support" />Cần hỗ trợ? <span aria-hidden="true">→</span></a>
    </div>
  </footer>;
}

export function PublicShell({ children, isSearch, onSearch, onLogin, onRegister, onHome, chatbot }) {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const closeSidebar = () => setSidebarOpen(false);
  const go = action => { closeSidebar(); action?.(); };

  return <div className="public-shell public-shell-sidebar app-shell-sidebar">
    <CustomerSidebar open={sidebarOpen} activePage={isSearch ? 'search' : 'dashboard'}
      onNavigate={page => go(page === 'search' ? onSearch : onHome)} onLogin={() => go(onLogin)} />
    {sidebarOpen && <button type="button" className="sidebar-overlay" aria-label="Đóng menu" onClick={closeSidebar} />}
    <main className="public-shell-main">
      <header className="public-topbar">
        <button type="button" className="public-mobile-menu" aria-label="Mở menu" aria-expanded={sidebarOpen} onClick={() => setSidebarOpen(true)}><span /><span /><span /></button>
        <div className="breadcrumb">
          <button type="button" className="breadcrumb-home" onClick={() => go(onHome)}>Trang chủ</button>
          <span className="breadcrumb-divider" aria-hidden="true">/</span>
          <strong>{isSearch ? pageTitles.search : 'Tổng quan'}</strong>
        </div>
        <nav className="public-nav" aria-label="Tài khoản"><button className="btn btn-outline btn-sm" onClick={onLogin}>Đăng nhập</button><button className="btn btn-primary btn-sm" onClick={onRegister}>Đăng ký</button></nav>
      </header>
      {children}
      <SiteFooter />
    </main>
    {chatbot}
  </div>;
}

export function AppShell({ state, account, role, children, onNavigate, onBookings, onLogout, fullWidth, chatbot }) {
  const initials = account.name.split(' ').map(part => part[0]).slice(-2).join('').toUpperCase();
  const profile = React.useRef(null);
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const activePage = fullWidth && state.page === 'customer-home' ? 'dashboard' : state.page;
  const navigateFromShell = page => {
    setSidebarOpen(false);
    if (profile.current) profile.current.open = false;
    onNavigate(page);
  };

  const customerMenu = role === 'customer';
  const currentPageTitle = pageTitles[state.page] || 'Trang chủ';
  const topbarTitle = !customerMenu && state.page === 'dashboard' ? 'Tổng quan quản trị'
    : fullWidth ? (customerMenu ? 'Tổng quan' : 'Khám phá sân') : currentPageTitle;
  const navigateCustomer = page => {
    if (page === 'bookings') {
      setSidebarOpen(false);
      if (profile.current) profile.current.open = false;
      return onBookings();
    }
    navigateFromShell(page);
  };

  return <div className="app-shell app-shell-sidebar">
    {customerMenu ? <CustomerSidebar open={sidebarOpen} activePage={state.page} onNavigate={navigateCustomer} />
      : <aside className={`sidebar sidebar-home sidebar-home-admin${sidebarOpen ? ' open' : ''}`} aria-label="Điều hướng quản trị">
      <Brand onClick={() => navigateFromShell('dashboard')} />
      <nav className="sidebar-nav" aria-label="Điều hướng chính">
        {navByRole[role].map((item, index) => item.section
          ? <div className="nav-section-label" key={`${item.section}-${index}`}>{item.section}</div>
          : <button type="button" key={item.id} className={`nav-item ${activePage === item.id ? 'active' : ''}`} aria-current={activePage === item.id ? 'page' : undefined} onClick={() => navigateFromShell(item.id)}><span className="nav-icon"><CourtIcon name={item.icon} /></span><span>{item.label}</span></button>)}
      </nav>
      <div className="sidebar-copyright">© {new Date().getFullYear()} SanVIP</div>
    </aside>}
    {sidebarOpen && <button type="button" className="sidebar-overlay" aria-label="Đóng menu" onClick={() => setSidebarOpen(false)} />}
    <main className="main-content">
      <header className="topbar topbar-auth sidebar-topbar">
        <button type="button" className="mobile-menu" aria-label="Mở menu" aria-expanded={sidebarOpen} onClick={() => setSidebarOpen(true)}><span /><span /><span /></button>
        <div className="breadcrumb">
          {!(role !== 'customer' && state.page === 'dashboard') && <>
            <button type="button" className="breadcrumb-home" onClick={() => navigateFromShell('dashboard')}>{customerMenu ? 'Trang chủ' : 'Tổng quan'}</button>
            <span className="breadcrumb-divider" aria-hidden="true">/</span>
          </>}
          <strong>{topbarTitle}</strong>
        </div>
        <div className="topbar-actions">
          {!customerMenu && <span className="scope-chip">{roleMeta[role].label}</span>}
          <details className="profile-menu-wrap" ref={profile}>
            <summary className="topbar-account topbar-profile-trigger" aria-label={`Hồ sơ của ${account.name}`}><span className="avatar avatar-green" aria-hidden="true">{initials}</span><span className="topbar-profile-name">{account.name}</span></summary>
            <div className="profile-menu">
              <div className="profile-menu-copy"><strong>{account.name}</strong><span>{roleMeta[role].label}</span></div>
              <button type="button" className={`profile-menu-link ${state.page === 'profile' ? 'active' : ''}`} onClick={() => navigateFromShell('profile')}><span className="profile-menu-icon" aria-hidden="true">◉</span><span>Thông tin cá nhân</span></button>
              <button type="button" className="profile-menu-action" onClick={onLogout}>Đăng xuất</button>
            </div>
          </details>
        </div>
      </header>
      {customerMenu && !fullWidth && !['search', 'bookings'].includes(state.page) && <div className="breadcrumb-wrap"><div className="breadcrumb"><span>SanVIP</span><span className="breadcrumb-divider">/</span><strong>{currentPageTitle}</strong></div></div>}
      <section className={fullWidth ? 'customer-home-content' : 'page-content'} id="pageRoot">{children}</section>
      <SiteFooter />
    </main>
    {chatbot}
  </div>;
}

