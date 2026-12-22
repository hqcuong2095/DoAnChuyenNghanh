import { fail, text } from '../../utils/http.js';
import { hashPassword, verifyPassword } from './sessionService.js';

export function updateProfile({ state, own, payload }) {
  const name = text(payload.name);
  const phone = text(payload.phone);
  const email = text(payload.email).toLowerCase() || null;
  if (!name || !phone || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    fail('Thông tin cá nhân không hợp lệ.');
  }
  if (email && state.accounts.some(item => item.id !== own.id && item.email?.toLowerCase() === email)) {
    fail('Email đã được sử dụng.', 409);
  }
  state.accounts = state.accounts.map(item => item.id === own.id ? { ...item, name, phone, email } : item);
}

export function changePassword({ state, own, payload }) {
  if (!verifyPassword(payload.currentPassword, own.passwordHash)) {
    fail('Mật khẩu hiện tại không đúng.', 403);
  }
  if (typeof payload.newPassword !== 'string' || payload.newPassword.length < 8) {
    fail('Mật khẩu mới cần tối thiểu 8 ký tự.');
  }
  state.accounts = state.accounts.map(item => item.id === own.id ? { ...item, passwordHash: hashPassword(payload.newPassword) } : item);
}

export function toggleAccountStatus({ state, own, admin, payload }) {
  if (!admin) fail('Chỉ quản trị viên được khóa tài khoản.', 403);
  const target = state.accounts.find(item => item.id === payload.id);
  if (!target) fail('Không tìm thấy tài khoản.', 404);
  if (target.id === own.id) fail('Không thể tự khóa tài khoản đang dùng.');
  const status = payload.status ?? (target.status === 'HOAT_DONG' ? 'KHOA' : 'HOAT_DONG');
  if (!['HOAT_DONG', 'KHOA'].includes(status)) fail('Trạng thái tài khoản không hợp lệ.');
  const activeAdmins = state.accounts.filter(item => item.role === 'admin' && item.status === 'HOAT_DONG').length;
  if (status === 'KHOA' && target.role === 'admin' && target.status === 'HOAT_DONG' && activeAdmins <= 1) {
    fail('Không thể khóa quản trị viên cuối cùng.');
  }
  target.status = status;
}
