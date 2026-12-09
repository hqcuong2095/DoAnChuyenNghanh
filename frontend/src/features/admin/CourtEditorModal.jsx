import React from 'react';
import { Modal } from '../../components/common';

export function CourtEditorModal({ court, onClose, onSubmit }) {
  const [form, setForm] = React.useState(() => ({
    name: court?.name || '',
    type: court?.type || '',
    address: court?.address || '',
    status: court?.status || 'ACTIVE',
    slots: court?.slots?.map(slot => ({ ...slot })) || [{ id: `new-slot-${Date.now()}`, start: '18:00', end: '19:00', price: 200000 }]
  }));
  const update = event => setForm(previous => ({ ...previous, [event.target.name]: event.target.value }));
  const updateSlot = (slotId, field, value) => setForm(previous => ({ ...previous, slots: previous.slots.map(slot => slot.id === slotId ? { ...slot, [field]: field === 'price' ? Number(value) : value } : slot) }));
  const addSlot = () => setForm(previous => ({ ...previous, slots: [...previous.slots, { id: `new-slot-${Date.now()}`, start: '18:00', end: '19:00', price: 200000 }] }));
  const removeSlot = slotId => setForm(previous => ({ ...previous, slots: previous.slots.filter(slot => slot.id !== slotId) }));

  return <Modal wide title={court ? 'Chỉnh sửa sân' : 'Thêm sân mới'} onClose={onClose} actions={<><button className="btn btn-outline" onClick={onClose}>Hủy</button><button className="btn btn-primary" onClick={() => onSubmit(form)}>{court ? 'Lưu thay đổi' : 'Thêm sân'}</button></>}>
    <div className="court-editor-form">
      <div className="field-grid">
        <label className="field"><span className="field-label">Tên sân</span><input className="field-control" name="name" value={form.name} onChange={update} placeholder="Ví dụ: Sân cầu lông Sơn Kỳ" autoFocus /></label>
        <label className="field"><span className="field-label">Loại sân</span><input className="field-control" name="type" value={form.type} onChange={update} placeholder="Ví dụ: Cầu lông trong nhà" /></label>
        <label className="field"><span className="field-label">Địa chỉ</span><input className="field-control" name="address" value={form.address} onChange={update} placeholder="Số nhà, đường, quận/huyện" /></label>
        <label className="field"><span className="field-label">Trạng thái</span><select className="field-control" name="status" value={form.status} onChange={update}><option value="ACTIVE">Đang hoạt động</option><option value="MAINTENANCE">Đang bảo trì</option></select></label>
      </div>
      <div className="court-editor-heading"><div><h3>Khung giờ và giá thuê</h3><p>Thiết lập giờ mở cửa và giá riêng cho từng khung giờ.</p></div><button type="button" className="btn btn-outline btn-sm" onClick={addSlot}>＋ Thêm khung giờ</button></div>
      <div className="court-slot-editor-list">
        {form.slots.map((slot, index) => <div className="court-slot-editor" key={slot.id}>
          <span className="court-slot-editor-index">{String(index + 1).padStart(2, '0')}</span>
          <label className="field"><span className="field-label">Bắt đầu</span><input className="field-control" type="time" value={slot.start} onChange={event => updateSlot(slot.id, 'start', event.target.value)} /></label>
          <label className="field"><span className="field-label">Kết thúc</span><input className="field-control" type="time" value={slot.end} onChange={event => updateSlot(slot.id, 'end', event.target.value)} /></label>
          <label className="field court-slot-price-field"><span className="field-label">Giá thuê (₫)</span><input className="field-control" type="number" min="0" step="1000" value={slot.price} onChange={event => updateSlot(slot.id, 'price', event.target.value)} /></label>
          <button type="button" className="icon-button court-slot-remove" aria-label={`Xóa khung giờ ${index + 1}`} disabled={form.slots.length === 1} onClick={() => removeSlot(slot.id)}>×</button>
        </div>)}
      </div>
    </div>
  </Modal>;
}
