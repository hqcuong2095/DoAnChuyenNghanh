import React from 'react';
import CourtIcon from '../../components/common/CourtIcon';

export default function AdminHeading({ icon, title, description, actions }) {
  return <header className="admin-heading">
    <div className="admin-heading-intro">
      <span className="admin-heading-icon"><CourtIcon name={icon} /></span>
      <div><h1>{title}</h1>{description && <p>{description}</p>}</div>
    </div>
    {actions && <div className="admin-heading-actions">{actions}</div>}
  </header>;
}
