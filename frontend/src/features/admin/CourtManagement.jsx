import React from 'react';
import { PageHeading } from '../../components/common';
import { money } from '../../utils';

export default function CourtManagement({ courts, onAdd, onEdit, onToggle, onView, onDelete }) {
  return <div>
    <PageHeading eyebrow="Danh mục" title="Sân, khung giờ & bảng giá" description="Thêm, sửa sân; quản lý trạng thái bảo trì, khung giờ không chồng lấn và giá theo sân." actions={<button className="btn btn-primary" onClick={onAdd}>＋ Thêm sân</button>} />
    <article className="card card-pad"><div className="table-wrap"><table><thead><tr><th>Sân</th><th>Loại sân</th><th>Khung giờ & giá</th><th>Trạng thái</th><th></th></tr></thead><tbody>{courts.map(court => <tr key={court.id}><td><strong>{court.name}</strong><div className="field-help">{court.address}</div></td><td>{court.type}</td><td><strong>{court.slots.length} khung giờ</strong><div className="field-help">Từ {court.slots.length ? money(Math.min(...court.slots.map(slot => slot.price))) : 'Chưa có giá'}</div></td><td><span className={`status ${court.status === 'ACTIVE' ? 'status-success' : 'status-danger'}`}>{court.status === 'ACTIVE' ? 'Đang hoạt động' : 'Đang bảo trì'}</span></td><td><div className="booking-actions"><button className="btn btn-outline btn-sm" onClick={() => onView(court)}>Chi tiết</button><button className="btn btn-outline btn-sm" onClick={() => onEdit(court)}>Sửa</button><button className="btn btn-secondary btn-sm" onClick={() => onToggle(court)}>{court.status === 'ACTIVE' ? 'Bảo trì' : 'Mở hoạt động'}</button><button className="btn btn-danger btn-sm" onClick={() => onDelete(court)}>Xóa</button></div></td></tr>)}</tbody></table></div></article>
  </div>;
}
