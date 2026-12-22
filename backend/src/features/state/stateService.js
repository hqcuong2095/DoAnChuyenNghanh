import { getDatabase, transaction } from '../../database/connection.js';
import { readAccounts, writeAccounts } from '../auth/accountRepository.js';
import { readCourts, readDeletedCourtIds, writeCourts } from '../courts/courtRepository.js';
import { readBookings, readTransactions, writeBookings } from '../bookings/bookingRepository.js';

export async function readState(db = getDatabase()) {
  const [initialized] = await db.query("SELECT value FROM metadata WHERE `key` = 'initialized'");
  if (!initialized.length) return null;
  const [[updatedAt], [revision]] = await Promise.all([
    db.query("SELECT value FROM metadata WHERE `key` = 'updatedAt'"),
    db.query("SELECT value FROM metadata WHERE `key` = 'revision'")
  ]);
  return {
    accounts: await readAccounts(db),
    courts: await readCourts(db),
    deletedCourtIds: await readDeletedCourtIds(db),
    bookings: await readBookings(db),
    transactions: await readTransactions(db),
    updatedAt: updatedAt[0]?.value || null,
    revision: Number(revision[0]?.value || 0)
  };
}

async function writeState(db, input) {
  const keys = ['accounts', 'courts', 'deletedCourtIds', 'bookings', 'transactions'];
  if (!input || keys.some(key => !Array.isArray(input[key]))) {
    throw new TypeError('Dữ liệu phải có đủ accounts, courts, deletedCourtIds, bookings và transactions dạng mảng.');
  }
  const updatedAt = new Date().toISOString();
  const [[revisionRow]] = await db.query("SELECT value FROM metadata WHERE `key` = 'revision'");
  const [sessions] = await db.query('SELECT token_hash, account_id, expires_at FROM sessions');
  const revision = Number(revisionRow?.value || 0) + 1;

  await db.query('DELETE FROM transactions');
  await db.query('DELETE FROM bookings');
  await db.query('DELETE FROM deleted_courts');
  await db.query('DELETE FROM courts');
  await db.query('DELETE FROM accounts');
  await writeAccounts(db, input.accounts);
  for (const session of sessions) {
    if (input.accounts.some(account => account.id === session.account_id)) {
      await db.query(
        'INSERT INTO sessions (token_hash, account_id, expires_at) VALUES (?, ?, ?)',
        [session.token_hash, session.account_id, session.expires_at]
      );
    }
  }
  await writeCourts(db, input.courts, input.deletedCourtIds);
  await writeBookings(db, input.bookings, input.transactions);
  await db.query(
    "INSERT INTO metadata (`key`, value) VALUES ('initialized', '1'), ('updatedAt', ?), ('revision', ?) ON DUPLICATE KEY UPDATE value = VALUES(value)",
    [updatedAt, String(revision)]
  );
}

export async function saveState(input) {
  await transaction(db => writeState(db, input));
  return readState();
}

export async function mutateState(work) {
  return transaction(async db => {
    // Serialize snapshot writes to avoid overwriting concurrent changes.
    await db.query("SELECT value FROM metadata WHERE `key` = 'initialized' FOR UPDATE");
    const state = await readState(db);
    if (!state) throw Object.assign(new Error('Chưa có dữ liệu.'), { status: 503 });
    const result = await work(state);
    await writeState(db, state);
    return result;
  });
}

