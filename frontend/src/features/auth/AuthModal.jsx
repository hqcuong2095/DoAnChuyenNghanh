import React from 'react';

export default function AuthModal({ mode, onModeChange, onClose, onLogin, onRegister }) {
  const isLogin = mode === 'login';
  const [form, setForm] = React.useState({ identity: '', password: '', name: '', email: '' });
  const update = event => setForm(previous => ({ ...previous, [event.target.name]: event.target.value }));

  return <div className="auth-modal-backdrop" onClick={event => event.target === event.currentTarget && onClose()}>
    <section className={`auth-modal ${isLogin ? '' : 'auth-modal-register'}`} role="dialog" aria-modal="true" aria-label={isLogin ? 'Đăng nhập' : 'Đăng ký'}>
      <button type="button" className="auth-modal-close" onClick={onClose} aria-label="Đóng">×</button>
      <div className="auth-modal-heading">
        {isLogin && <span className="eyebrow">Chào mừng trở lại</span>}
        <h2>{isLogin ? 'Đăng nhập hệ thống' : 'Bắt đầu hành trình ra sân'}</h2>
        <p>{isLogin ? 'Đăng nhập để tạo đơn và quản lý lịch đặt của bạn.' : 'Một tài khoản, cho những trận đấu đáng nhớ.'}</p>
      </div>
      {isLogin ? <form className="auth-form" onSubmit={event => { event.preventDefault(); onLogin(form); }}>
        <label className="field"><span className="field-label">Tên đăng nhập hoặc email</span><input className="field-control" name="identity" value={form.identity} onChange={update} placeholder="Tên đăng nhập hoặc email" required /></label>
        <label className="field"><span className="field-label">Mật khẩu</span><input className="field-control" name="password" type="password" value={form.password} onChange={update} placeholder="Nhập mật khẩu" required /></label>
        <button type="submit" className="btn btn-primary btn-full">Đăng nhập</button>
      </form> : <form className="auth-form" onSubmit={event => { event.preventDefault(); onRegister({ name: form.name, email: form.email, password: form.password }); }}>
        <label className="field"><span className="field-label">Họ và tên</span><input className="field-control" name="name" value={form.name} onChange={update} placeholder="Nguyễn Minh Anh" autoComplete="name" required autoFocus /></label>
        <label className="field"><span className="field-label">Email</span><input className="field-control" name="email" type="email" value={form.email} onChange={update} placeholder="ban@email.com" autoComplete="email" required /></label>
        <label className="field"><span className="field-label">Mật khẩu</span><input className="field-control" name="password" type="password" minLength={8} value={form.password} onChange={update} placeholder="Tối thiểu 8 ký tự" autoComplete="new-password" required /></label>
        <button type="submit" className="btn btn-primary btn-full">Tạo tài khoản <span aria-hidden="true">→</span></button>
      </form>}
      <div className="auth-switch">{isLogin ? 'Chưa có tài khoản?' : 'Bạn đã có tài khoản?'} <button type="button" className="link-button" onClick={() => onModeChange(isLogin ? 'register' : 'login')}>{isLogin ? 'Đăng ký ngay' : 'Đăng nhập'}</button></div>
    </section>
  </div>;
}
