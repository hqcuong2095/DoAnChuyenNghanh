import React, { useState } from 'react';
import { EmptyState } from '../../components/common';
import CourtIcon from '../../components/common/CourtIcon';
import { money } from '../../utils';
import { getCourtPhoto } from '../courts/courtPhotos';
import AdminHeading from './AdminHeading';

export default function CourtManagement({ courts, bookings, onAdd, onEdit, onToggle, onView, onDelete }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const search = query.trim().toLocaleLowerCase('vi-VN');
  const filtered = courts.filter(court => (status === 'all' || court.status === status) &&
    [court.name, court.type, court.address].some(value => value.toLocaleLowerCase('vi-VN').includes(search)));
  const bookedCourts = new Set(bookings.map(booking => booking.courtId));

  return <div className="admin-page">
    <AdminHeading icon="football" title="Quản lý sân"
      description="Cập nhật thông tin sân, khung giờ, giá thuê và trạng thái hoạt động."
      actions={<button className="btn btn-primary" onClick={onAdd}><span aria-hidden="true">+</span> Thêm sân</button>} />
    <section className="admin-panel">
      <header className="admin-toolbar">
        <div><h2>Danh sách sân</h2><p aria-live="polite">{filtered.length} / {courts.length} sân</p></div>
        <div className="admin-filters">
          <label className="field"><span className="field-label">Tìm sân</span>
            <span className="admin-search-control"><CourtIcon name="search" /><input className="field-control" type="search" placeholder="Tên, môn hoặc địa chỉ" value={query} onChange={e => setQuery(e.target.value)} /></span>
          </label>
          <label className="field"><span className="field-label">Trạng thái</span>
            <select className="field-control" value={status} onChange={e => setStatus(e.target.value)}>
              <option value="all">Tất cả trạng thái</option><option value="ACTIVE">Đang hoạt động</option><option value="MAINTENANCE">Đang bảo trì</option>
            </select>
          </label>
        </div>
      </header>
      {filtered.length ? <div className="table-wrap admin-table-wrap" tabIndex={0} role="region" aria-label="Danh sách sân">
        <table className="admin-table">
          <thead><tr><th scope="col">Sân / địa chỉ</th><th scope="col">Môn thể thao</th><th scope="col">Khung giờ & giá</th><th scope="col">Trạng thái</th><th scope="col">Thao tác</th></tr></thead>
          <tbody>{filtered.map(court => {
            const photo = getCourtPhoto(court.id);
            const active = court.status === 'ACTIVE';
            const hasBookings = bookedCourts.has(court.id);
            return <tr key={court.id}>
              <td><div className="admin-table-identity">
                <span className="admin-record-icon admin-court-thumb">{photo ? <img src={photo} alt="" loading="lazy" /> : <CourtIcon name="football" />}</span>
                <div><strong>{court.name}</strong><small>{court.address}</small></div>
              </div></td>
              <td>{court.type}</td>
              <td><strong>{court.slots.length} khung giờ</strong><small>{court.slots.length ? `Từ ${money(Math.min(...court.slots.map(slot => slot.price)))}` : 'Chưa có giá'}</small></td>
              <td><span className={`status ${active ? 'status-success' : 'status-pending'}`}>{active ? 'Đang hoạt động' : 'Đang bảo trì'}</span></td>
              <td><div className="admin-row-actions">
                <button className="btn btn-outline btn-sm" onClick={() => onView(court)}>Chi tiết</button>
                <button className="btn btn-outline btn-sm" onClick={() => onEdit(court)}>Sửa</button>
                <button className="btn btn-secondary btn-sm" onClick={() => onToggle(court)}>{active ? 'Bảo trì' : 'Mở lại'}</button>
                {!hasBookings && <button className="btn btn-danger btn-sm" onClick={() => onDelete(court)}>Xóa</button>}
              </div>{hasBookings && <small className="admin-row-note">Sân đã có lịch sử đặt</small>}</td>
            </tr>;
          })}</tbody>
        </table>
      </div> : <EmptyState title="Không tìm thấy sân"
        detail="Hãy thử đổi bộ lọc hoặc từ khóa tìm kiếm." icon={<CourtIcon name="football" />} />}
    </section>
  </div>;
}
