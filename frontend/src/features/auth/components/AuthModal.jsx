import React from 'react';

export default function AuthModal({ mode, onModeChange, onClose, onLogin, onRegister }) {
  const isLogin = mode === 'login';
  const [form, setForm] = React.useState({ identity: '', password: '', name: '', username: '', email: '', phone: '' });
  const update = event => setForm(previous => ({ ...previous, [event.target.name]: event.target.value }));

  return <div className="auth-modal-backdrop" onClick={event => event.target === event.currentTarget && onClose()}>
    <section className="auth-modal" role="dialog" aria-modal="true" aria-label={isLogin ? 'Đăng nhập' : 'Đăng ký'}>
      <button className="auth-modal-close" onClick={onClose} aria-label="Đóng">×</button>
      <div className="auth-modal-heading"><span className="eyebrow">{isLogin ? 'Chào mừng trở lại' : 'Tạo tài khoản khách hàng'}</span><h2>{isLogin ? 'Đăng nhập hệ thống' : 'Đăng ký tài khoản'}</h2><p>{isLogin ? 'Đăng nhập để tạo đơn và quản lý lịch đặt của bạn.' : 'Tài khoản đăng ký mới luôn được cấp vai trò Khách hàng.'}</p></div>
      {isLogin ? <div className="auth-form"><label className="field"><span className="field-label">Tên đăng nhập hoặc email</span><input className="field-control" name="identity" value={form.identity} onChange={update} placeholder="Tên đăng nhập hoặc email" /></label><label className="field"><span className="field-label">Mật khẩu</span><input className="field-control" name="password" type="password" value={form.password} onChange={update} placeholder="Nhập mật khẩu" /></label><button className="btn btn-primary btn-full" onClick={() => onLogin(form)}>Đăng nhập</button></div> : <div className="auth-form"><div className="field-grid"><label className="field"><span className="field-label">Họ và tên</span><input className="field-control" name="name" value={form.name} onChange={update} placeholder="Nguyễn Văn A" /></label><label className="field"><span className="field-label">Tên đăng nhập</span><input className="field-control" name="username" value={form.username} onChange={update} placeholder="Tên đăng nhập" /></label><label className="field"><span className="field-label">Email (không bắt buộc)</span><input className="field-control" name="email" type="email" value={form.email} onChange={update} placeholder="email@example.com" /></label><label className="field"><span className="field-label">Số điện thoại</span><input className="field-control" name="phone" value={form.phone} onChange={update} placeholder="Số điện thoại" /></label></div><label className="field"><span className="field-label">Mật khẩu</span><input className="field-control" name="password" type="password" value={form.password} onChange={update} placeholder="Tối thiểu 6 ký tự" /></label><button className="btn btn-primary btn-full" onClick={() => onRegister(form)}>Tạo tài khoản khách hàng</button></div>}
      <div className="auth-switch">{isLogin ? 'Chưa có tài khoản?' : 'Đã có tài khoản?'} <button className="link-button" onClick={() => onModeChange(isLogin ? 'register' : 'login')}>{isLogin ? 'Đăng ký ngay' : 'Đăng nhập'}</button></div>
    </section>
  </div>;
}
