import { randomUUID } from 'node:crypto';
import { getDatabase, transaction } from '../../database/connection.js';
import { readJson, sendJson } from '../../utils/http.js';
import { visibleState } from '../state/visibleState.js';
import { endSession, hashPassword, sessionAccount, startSession, verifyPassword } from './sessionService.js';

function invalid(message) { throw Object.assign(new Error(message), { status: 400 }); }

export async function login(request, response) {
  const { identity, password } = await readJson(request);
  const name = String(identity || '').trim();
  const [rows] = await getDatabase().query(
    'SELECT data FROM accounts WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?)',
    [name, name]
  );
  const account = rows[0] ? JSON.parse(rows[0].data) : null;
  if (!account || account.status !== 'HOAT_DONG' || !verifyPassword(password, account.passwordHash))
    throw Object.assign(new Error('Tài khoản hoặc mật khẩu không đúng.'), { status: 401 });
  await startSession(request, response, account);
  sendJson(response, 200, await visibleState(account));
}

export async function register(request, response) {
  const body = await readJson(request);
  const name = String(body.name || '').trim();
  const username = String(body.username || '').trim();
  const email = String(body.email || '').trim().toLowerCase() || null;
  const phone = String(body.phone || '').trim();
  const password = String(body.password || '');
  if (!name || !username || !phone || password.length < 6 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)))
    invalid('Vui lòng nhập họ tên, tên đăng nhập, số điện thoại hợp lệ và mật khẩu tối thiểu 6 ký tự. Email nếu nhập cần đúng định dạng.');
  const account = { id: `KH-${randomUUID()}`, name, username, email, phone, role: 'customer', status: 'HOAT_DONG', passwordHash: hashPassword(password) };
  await transaction(async db => {
    const [initialized] = await db.query("SELECT value FROM metadata WHERE `key` = 'initialized'");
    if (!initialized.length) throw Object.assign(new Error('Dữ liệu hệ thống chưa được khởi tạo.'), { status: 503 });
    await db.query(
      'INSERT INTO accounts (id, username, email, role, status, data) VALUES (?, ?, ?, ?, ?, ?)',
      [account.id, account.username, account.email, account.role, account.status, JSON.stringify(account)]
    );
    await db.query("UPDATE metadata SET value = CAST(value AS UNSIGNED) + 1 WHERE `key` = 'revision'");
    await db.query("UPDATE metadata SET value = ? WHERE `key` = 'updatedAt'", [new Date().toISOString()]);
  });
  await startSession(request, response, account);
  sendJson(response, 201, await visibleState(account));
}

export async function me(request, response) {
  sendJson(response, 200, await visibleState(await sessionAccount(request)));
}

export async function logout(request, response) {
  await endSession(request, response);
  sendJson(response, 200, { ok: true });
}
