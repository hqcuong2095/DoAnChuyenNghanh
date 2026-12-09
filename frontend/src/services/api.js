const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest', ...(options.headers || {}) },
    ...options
  });
  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    const error = new Error(errorBody.message || `API ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

export const getBackendState = () => request('/state');
export const loginAccount = form => request('/auth/login', { method: 'POST', body: JSON.stringify(form) });
export const registerAccount = form => request('/auth/register', { method: 'POST', body: JSON.stringify(form) });
export const logoutAccount = () => request('/auth/logout', { method: 'POST' });
export const performAction = (type, payload) => request('/actions', { method: 'POST', body: JSON.stringify({ type, payload }) });
export const sendChatMessage = payload => request('/chat', { method: 'POST', body: JSON.stringify(payload) });
