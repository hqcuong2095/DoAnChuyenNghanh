import React from 'react';
import { PageHeading } from '../../components/common';

export function ProfilePage({ account, onSave, onPassword }) {
  const fromAccount = () => ({ name: account.name || '', phone: account.phone || '', email: account.email || '' });
  const [form, setForm] = React.useState(fromAccount);
  // Điền lại form khi dữ liệu tài khoản từ backend về (ví dụ sau khi nhấn F5).
  React.useEffect(() => { setForm(fromAccount()); }, [account.id, account.name, account.phone, account.email]);
  return <div><PageHeading eyebrow="Tài khoản" title="Thông tin cá nhân" description="Cập nhật thông tin liên hệ và mật khẩu đăng nhập." /><div className="two-col"><article className="card card-pad"><div className="field-grid"><label className="field"><span className="field-label">Họ và tên</span><input className="field-control" value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} /></label><label className="field"><span className="field-label">Số điện thoại</span><input className="field-control" value={form.phone} onChange={event => setForm({ ...form, phone: event.target.value })} /></label><label className="field"><span className="field-label">Email</span><input className="field-control" value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} /></label></div><button className="btn btn-primary" style={{ marginTop: 18 }} onClick={() => onSave(form)}>Lưu thông tin</button></article><article className="card card-pad"><div className="eyebrow">Bảo mật</div><h2 className="card-title">Đổi mật khẩu</h2><p className="card-subtitle">Mật khẩu mới cần tối thiểu 8 ký tự.</p><button className="btn btn-outline btn-full" style={{ marginTop: 18 }} onClick={onPassword}>Đổi mật khẩu</button></article></div></div>;
}
