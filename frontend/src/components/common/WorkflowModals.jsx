import React from 'react';
import { Modal } from './index';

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

