import React, { useState } from 'react';
import { EmptyState } from '../../components/common';
import CourtIcon from '../../components/common/CourtIcon';
import { roleMeta } from '../../store/data';
import { initials } from '../../utils';
import AdminHeading from './AdminHeading';

export default function AdminAccounts({ accounts, currentAccountId, onToggle }) {
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('all');
  const search = query.trim().toLocaleLowerCase('vi-VN');
  const filtered = accounts.filter(account => (role === 'all' || account.role === role) &&
    [account.name, account.username, account.email, account.phone].some(value => (value || '').toLocaleLowerCase('vi-VN').includes(search)));

  return <div className="admin-page">
    <AdminHeading icon="user" title="Tài khoản & phân quyền" description="Tra cứu tài khoản và cập nhật trạng thái truy cập." />
    <section className="admin-panel">
      <header className="admin-toolbar">
        <div><h2>Danh sách tài khoản</h2><p aria-live="polite">{filtered.length} / {accounts.length} tài khoản</p></div>
        <div className="admin-filters">
          <label className="field"><span className="field-label">Tìm tài khoản</span>
            <span className="admin-search-control"><CourtIcon name="search" /><input className="field-control" type="search" placeholder="Tên, email hoặc số điện thoại" value={query} onChange={e => setQuery(e.target.value)} /></span>
          </label>
          <label className="field"><span className="field-label">Vai trò</span>
            <select className="field-control" value={role} onChange={e => setRole(e.target.value)}>
              <option value="all">Tất cả vai trò</option>
              {Object.entries(roleMeta).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
        </div>
      </header>
      {filtered.length ? <div className="table-wrap admin-table-wrap" tabIndex={0} role="region" aria-label="Danh sách tài khoản">
        <table className="admin-table">
          <thead><tr><th scope="col">Người dùng</th><th scope="col">Vai trò</th><th scope="col">Liên hệ</th><th scope="col">Trạng thái</th><th scope="col">Thao tác</th></tr></thead>
          <tbody>{filtered.map(account => {
            const active = account.status === 'HOAT_DONG';
            const self = account.id === currentAccountId;
            return <tr key={account.id}>
              <td><div className="admin-table-identity">
                <span className="admin-record-icon admin-account-avatar">{initials(account.name || account.username || '?')}</span>
                <div><strong>{account.name || account.username}</strong><small>{account.username}</small></div>
              </div></td>
              <td>{roleMeta[account.role]?.label || account.role}</td>
              <td>{account.email || '—'}{account.phone && <small>{account.phone}</small>}</td>
              <td><span className={`status ${active ? 'status-success' : 'status-neutral'}`}>{active ? 'Hoạt động' : 'Bị khóa'}</span></td>
              <td>{self ? <span className="admin-row-note">Đang sử dụng</span> : <div className="admin-row-actions">
                <button className="btn btn-outline btn-sm" onClick={() => onToggle(account)}>{active ? 'Khóa' : 'Mở khóa'}</button>
              </div>}</td>
            </tr>;
          })}</tbody>
        </table>
      </div> : <EmptyState title="Không tìm thấy tài khoản" detail="Thử tìm bằng tên đăng nhập hoặc đổi vai trò." icon={<CourtIcon name="user" />} />}
    </section>
  </div>;
}
