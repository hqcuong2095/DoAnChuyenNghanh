import React from 'react';
import { ADMIN_ONLY_PAGES, CUSTOMER_ONLY_PAGES } from './index';

export function protectedRedirect(page, role, authenticated) {
  if (!authenticated && (ADMIN_ONLY_PAGES.has(page) || CUSTOMER_ONLY_PAGES.has(page) || ['profile', 'customer-home'].includes(page))) return 'dashboard';
  if (role !== 'admin' && ADMIN_ONLY_PAGES.has(page)) return 'dashboard';
  if (role === 'admin' && CUSTOMER_ONLY_PAGES.has(page)) return 'admin-orders';
  return null;
}

export default function ProtectedRoute({ page, role, authenticated, fallback, children }) {
  return protectedRedirect(page, role, authenticated) ? fallback : children;
}
