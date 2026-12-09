export const ROUTE_PAGES = new Set(['dashboard', 'customer-home', 'public-search', 'search', 'booking', 'bookings', 'profile', 'admin-orders', 'admin-courts', 'admin-accounts', 'admin-reports']);
export const ADMIN_ONLY_PAGES = new Set(['admin-orders', 'admin-courts', 'admin-accounts', 'admin-reports']);
export const CUSTOMER_ONLY_PAGES = new Set(['booking', 'bookings']);

export function pageFromUrl() {
  const page = new URLSearchParams(window.location.search).get('page');
  return page && ROUTE_PAGES.has(page) ? page : null;
}

export function updateRoute(page, mode = 'push') {
  if (mode === 'push' && (pageFromUrl() || 'dashboard') === page) return;
  const url = new URL(window.location.href);
  if (page === 'dashboard') url.searchParams.delete('page');
  else url.searchParams.set('page', page);
  window.history[`${mode}State`]({ page }, '', url);
}
