import React from 'react';
import { Modal } from './index';

export function SupportRequestModal({ onClose, onSubmit }) {
  const [form, setForm] = React.useState({ subject: '', message: '' });
  const update = event => setForm(previous => ({ ...previous, [event.target.name]: event.target.value }));
  return <Modal title="Gửi yêu cầu hỗ trợ" onClose={onClose} actions={<><button className="btn btn-outline" onClick={onClose}>Hủy</button><button className="btn btn-primary" onClick={() => onSubmit(form)}>Gửi yêu cầu</button></>}>
    <div className="auth-form">
      <label className="field"><span className="field-label">Chủ đề</span><input className="field-control" name="subject" value={form.subject} onChange={update} placeholder="Ví dụ: Cần hỗ trợ đặt sân" /></label>
      <label className="field"><span className="field-label">Nội dung</span><textarea className="field-control" name="message" rows="5" value={form.message} onChange={update} placeholder="Mô tả vấn đề hoặc yêu cầu của bạn" /></label>
    </div>
  </Modal>;
}

export function FormModal({ title, description, fields, initialValues, submitLabel = 'Lưu lại', onClose, onSubmit }) {
  const [values, setValues] = React.useState(initialValues);
  const update = event => setValues(previous => ({ ...previous, [event.target.name]: event.target.value }));
  return <Modal title={title} onClose={onClose} actions={<><button className="btn btn-outline" onClick={onClose}>Hủy</button><button className="btn btn-primary" onClick={() => onSubmit(values)}>{submitLabel}</button></>}>
    <div className="auth-form">
      {description && <p className="card-subtitle">{description}</p>}
      {fields.map(field => <label className="field" key={field.name}><span className="field-label">{field.label}</span>{field.multiline ? <textarea className="field-control" name={field.name} rows={field.rows || 4} value={values[field.name] || ''} onChange={update} placeholder={field.placeholder} autoFocus={field.autoFocus} /> : <input className="field-control" name={field.name} type={field.type || 'text'} value={values[field.name] || ''} onChange={update} placeholder={field.placeholder} autoFocus={field.autoFocus} />}</label>)}
    </div>
  </Modal>;
}

