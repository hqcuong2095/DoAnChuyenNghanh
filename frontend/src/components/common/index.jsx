import React from 'react';
import { money, statusClass, statusText } from '../../utils';

export function Brand({ light = false, onClick }) {
  const content = <><div className="brand-mark">VIP</div><div><div className="brand-name">SanVIP</div><div className="brand-subtitle">Đặt sân rõ ràng, đúng lịch</div></div></>;
  return onClick ? <button type="button" className={`brand brand-button ${light ? 'brand-light' : ''}`} onClick={onClick} aria-label="Về trang chủ">{content}</button> : <div className={`brand ${light ? 'brand-light' : ''}`}>{content}</div>;
}

export function PageHeading({ eyebrow, title, description, actions, centered = false }) {
  const shouldCenter = centered || title === 'Tìm sân & lịch trống';
  const enhanced = shouldCenter || title === 'Lịch sử đặt sân' || title === 'Thanh toán' || title === 'Tạo đơn đặt sân';
  return <div className={`page-heading ${shouldCenter ? 'page-heading-centered' : ''} ${enhanced && !shouldCenter ? 'page-heading-enhanced' : ''}`}><div className="page-heading-copy"><div className="eyebrow">{eyebrow}</div><h1 className="page-title">{title}</h1>{description && <p className="page-description">{description}</p>}</div>{actions && !shouldCenter && <div className="heading-actions">{actions}</div>}</div>;
}

export function MetricCard({ icon, label, value, detail, tone = '' }) {
  return <article className="card metric-card"><div className="metric-top"><span>{label}</span><span className="metric-icon">{icon}</span></div><div className="metric-value">{value}</div><div className={`metric-trend ${tone}`}>{detail}</div></article>;
}

export function StatusBadge({ status }) {
  return <span className={`status ${statusClass[status] || 'status-neutral'}`}>{statusText[status] || status}</span>;
}

export function PaymentBadge({ booking }) {
  const pending = booking.paymentStatus === 'CHO_XAC_NHAN';
  return <span className={`status ${booking.paymentStatus === 'DA_THANH_TOAN' ? 'status-success' : 'status-pending'}`}>{booking.paymentStatus === 'DA_THANH_TOAN' ? 'Đã thanh toán' : pending ? 'Chờ xác nhận thanh toán' : 'Chưa thanh toán'}</span>;
}

export function Modal({ title, children, actions, onClose, wide = false }) {
  return <div className="modal-backdrop" onClick={event => event.target === event.currentTarget && onClose()}><div className={`modal ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}><div className="modal-heading"><h2 className="modal-title">{title}</h2><button className="icon-button" onClick={onClose} aria-label="Đóng">×</button></div><div className="modal-text">{children}</div><div className="modal-actions">{actions || <button className="btn btn-primary" onClick={onClose}>Đã hiểu</button>}</div></div></div>;
}

export function Toast({ toast }) {
  if (!toast) return null;
  return <div className="toast-stack"><div className="toast"><span className="toast-icon">✓</span><div className="toast-copy"><strong>{toast.title}</strong><span>{toast.message}</span></div></div></div>;
}

export function EmptyState({ title, detail, icon = '✓', actions }) {
  return <div className="empty-state empty-state-card"><span className="empty-icon" aria-hidden="true">{icon}</span><strong>{title}</strong><span>{detail}</span>{actions && <div className="empty-state-actions">{actions}</div>}</div>;
}

export function BookingSummary({ booking, court, slot }) {
  return <div className="booking-summary"><div className="summary-row"><span>Mã đơn</span><strong>{booking.id}</strong></div>{booking.contact && Object.entries({name:'Người đặt', phone:'Số điện thoại', email:'Email', note:'Ghi chú'}).map(([key,label]) => booking.contact[key] && <div className="summary-row" key={key}><span>{label}</span><strong>{booking.contact[key]}</strong></div>)}<div className="summary-row"><span>Sân</span><strong>{court?.name}</strong></div><div className="summary-row"><span>Ngày sử dụng</span><strong>{booking.date}</strong></div><div className="summary-row"><span>Khung giờ</span><strong>{slot?.label}</strong></div><div className="summary-row"><span>Tổng tiền</span><strong>{money(booking.total)}</strong></div><div className="summary-row"><span>Trạng thái</span><StatusBadge status={booking.status} /></div></div>;
}
