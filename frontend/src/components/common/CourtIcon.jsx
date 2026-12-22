import React from 'react';

export default function CourtIcon({ name }) {
  const shapes = {
    pin: <><path d="M21 10c0 6-9 11-9 11S3 16 3 10a9 9 0 0 1 18 0Z" /><circle cx="12" cy="10" r="3" /></>,
    football: <><circle cx="12" cy="12" r="9" /><path d="m12 8 4 3-1.5 4.5h-5L8 11l4-3Zm0 0V3m4 8 4.5-2m-6 6.5 3 3.5m-8-3.5-3 3.5M8 11 3.5 9" /></>,
    badminton: <><path d="m7 13 8-9 5 5-9 8-4-4Zm-1 1-2 2a2.1 2.1 0 0 0 3 3l2-2m1-2 7-9m-4 11 5-6" /></>,
    tennis: <><ellipse cx="15.5" cy="8.5" rx="4.8" ry="6.3" transform="rotate(45 15.5 8.5)" /><path d="m6 18-3 3m3-3 5-5m2-8 6 6m-8-3 5 5m-2-2 5-5" /></>,
    pickleball: <><path d="M20 4a5 5 0 0 1 0 7l-4 4c-1.1 1.1-3.1 1.3-4.5.4L7 20l-3-3 4.6-4.5c-.9-1.4-.7-3.4.4-4.5l4-4a5 5 0 0 1 7 0Z" /><circle cx="15" cy="8" r="1" /><circle cx="15" cy="12" r="1" /></>,
    basketball: <><circle cx="12" cy="12" r="9" /><path d="m5.6 5.6 12.8 12.8M18.4 5.6 5.6 18.4M10 3.2A10 10 0 0 0 20.8 14M3.2 10A10 10 0 0 1 14 20.8" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M7 3v4m10-4v4M3 10h18m-14 5h3" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    wallet: <><rect x="3" y="6" width="18" height="15" rx="2" /><path d="M3 10h18M15 15h6M6 6V4h12" /></>,
    user: <><circle cx="12" cy="8" r="3.5" /><path d="M5 21v-2a7 7 0 0 1 14 0v2" /></>,
    chart: <path d="M3 3v18h18M8 16v-4m5 4V8m5 8V5" />,
    search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 4.5 4.5" /></>,
    filter: <><path d="M3 6h7m4 0h7M3 12h12m4 0h2M3 18h2m4 0h12" /><circle cx="12" cy="6" r="2" /><circle cx="17" cy="12" r="2" /><circle cx="7" cy="18" r="2" /></>,
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>
  };
  return <svg className="court-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{shapes[name]}</svg>;
}
