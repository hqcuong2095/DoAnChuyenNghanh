import { getHealth, getState } from '../features/state/stateController.js';
import { login, logout, me, register } from '../features/auth/authController.js';
import { performAction } from '../features/state/actionController.js';
import { chat } from '../features/chatbot/chatController.js';
import { sendJson } from '../utils/http.js';

export async function routeRequest(request, response) {
  const url = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
  try {
    if (request.method !== 'GET' && request.headers['x-requested-with'] !== 'XMLHttpRequest')
      return sendJson(response, 403, { message: 'Yêu cầu không hợp lệ.' });
    if (request.method === 'GET' && url.pathname === '/api/health') return getHealth(request, response);
    if (request.method === 'GET' && url.pathname === '/api/state') return await getState(request, response);
    if (request.method === 'GET' && url.pathname === '/api/auth/me') return await me(request, response);
    if (request.method === 'POST' && url.pathname === '/api/auth/login') return await login(request, response);
    if (request.method === 'POST' && url.pathname === '/api/auth/register') return await register(request, response);
    if (request.method === 'POST' && url.pathname === '/api/auth/logout') return await logout(request, response);
    if (request.method === 'POST' && url.pathname === '/api/actions') return await performAction(request, response);
    if (request.method === 'POST' && url.pathname === '/api/chat') return await chat(request, response);
    sendJson(response, 404, { message: 'Không tìm thấy API.' });
  } catch (error) {
    if (!error.status) console.error(error);
    const status = error.status || (error.code === 'ER_DUP_ENTRY' ? 409 : 500);
    sendJson(response, status, { message: error.status ? error.message : status === 409 ? 'Dữ liệu đã thay đổi hoặc bị trùng. Vui lòng tải lại trang.' : 'Máy chủ gặp lỗi. Vui lòng thử lại.' });
  }
}
