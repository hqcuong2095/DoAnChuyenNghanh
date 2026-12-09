import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { getDatabase } from '../../database/connection.js';

const SESSION_MS = 7 * 24 * 60 * 60 * 1000;
const COOKIE = 'sanvip_session';

export function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${scryptSync(password, salt, 64).toString('hex')}`;
}

export function verifyPassword(password, stored) {
  if (!stored || typeof password !== 'string') return false;
  const [salt, hash] = stored.split(':');
  if (!salt || !hash || !/^[a-f0-9]{128}$/.test(hash)) return false;
  const expected = Buffer.from(hash, 'hex');
  return timingSafeEqual(scryptSync(password, salt, expected.length), expected);
}

export function publicAccount(account) {
  if (!account) return null;
  const { password, passwordHash, ...safe } = account;
  return safe;
}

export async function migratePasswords() {
  const db = getDatabase();
  const [rows] = await db.query('SELECT id, data, status FROM accounts');
  for (const row of rows) {
    const account = JSON.parse(row.data);
    if (account.password) {
      account.passwordHash = hashPassword(account.password);
      delete account.password;
      await db.query('UPDATE accounts SET data = ?, status = ? WHERE id = ?', [JSON.stringify(account), account.status, row.id]);
    }
  }

  const [demoRows] = await db.query("SELECT id, data, status FROM accounts WHERE id = 'QT001'");
  const demo = demoRows[0];
  if (demo) {
    const account = JSON.parse(demo.data);
    if (verifyPassword('admin', account.passwordHash) || verifyPassword('admin123', account.passwordHash)) {
      if (process.env.ADMIN_PASSWORD?.length >= 12) {
        account.passwordHash = hashPassword(process.env.ADMIN_PASSWORD);
        await db.query('UPDATE accounts SET data = ?, status = ? WHERE id = ?', [JSON.stringify(account), account.status, account.id]);
      } else if (process.env.NODE_ENV === 'production') {
        throw new Error('Đặt ADMIN_PASSWORD (tối thiểu 12 ký tự) để thay mật khẩu quản trị demo trước khi chạy production.');
      }
    }
  }

  if (process.env.NODE_ENV === 'production') {
    const [demoCustomers] = await db.query("SELECT id, data, status FROM accounts WHERE id IN ('KH001', 'KH002')");
    for (const row of demoCustomers) {
      const account = JSON.parse(row.data);
      if (verifyPassword('demo123', account.passwordHash)) {
        account.status = 'KHOA';
        await db.query('UPDATE accounts SET data = ?, status = ? WHERE id = ?', [JSON.stringify(account), account.status, account.id]);
      }
    }
  }
}

function tokenHash(token) {
  return createHash('sha256').update(token).digest('hex');
}

function cookieToken(request) {
  const raw = request.headers.cookie || '';
  return raw.split(';').map(part => part.trim()).find(part => part.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1) || null;
}

export async function sessionAccount(request) {
  const token = cookieToken(request);
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const [rows] = await getDatabase().query(`SELECT a.data, a.status FROM sessions s JOIN accounts a ON a.id = s.account_id
    WHERE s.token_hash = ? AND s.expires_at > ?`, [tokenHash(token), Date.now()]);
  const row = rows[0];
  if (!row || row.status !== 'HOAT_DONG') return null;
  return JSON.parse(row.data);
}

export async function startSession(request, response, account) {
  await endSession(request, response);
  const token = randomBytes(32).toString('hex');
  await getDatabase().query(
    'INSERT INTO sessions (token_hash, account_id, expires_at) VALUES (?, ?, ?)',
    [tokenHash(token), account.id, Date.now() + SESSION_MS]
  );
  response.setHeader('Set-Cookie', `${COOKIE}=${token}; HttpOnly; SameSite=Lax; Path=/api; Max-Age=${SESSION_MS / 1000}${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`);
}

export async function endSession(request, response) {
  const token = cookieToken(request);
  if (token) await getDatabase().query('DELETE FROM sessions WHERE token_hash = ?', [tokenHash(token)]);
  response.setHeader('Set-Cookie', `${COOKIE}=; HttpOnly; SameSite=Lax; Path=/api; Max-Age=0${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`);
}

export async function requireAccount(request, role) {
  const account = await sessionAccount(request);
  if (!account) throw Object.assign(new Error('Vui lòng đăng nhập.'), { status: 401 });
  if (role && account.role !== role) throw Object.assign(new Error('Bạn không có quyền thực hiện thao tác này.'), { status: 403 });
  return account;
}
