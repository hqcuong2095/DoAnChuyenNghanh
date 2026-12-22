import { transaction } from '../../database/connection.js';

export async function readAccounts(db) {
  const [rows] = await db.query('SELECT data FROM accounts ORDER BY row_id');
  return rows.map(row => JSON.parse(row.data));
}

export async function migrateStaffAccounts() {
  await transaction(async db => {
    await db.query("SELECT value FROM metadata WHERE `key` = 'initialized' FOR UPDATE");
    const [result] = await db.query(`
      UPDATE accounts
      SET role = 'customer', data = JSON_REMOVE(JSON_SET(data, '$.role', 'customer'), '$.courtIds')
      WHERE role = 'staff' OR JSON_UNQUOTE(JSON_EXTRACT(data, '$.role')) = 'staff'
    `);
    if (!result.affectedRows) return;
    await db.query("UPDATE metadata SET value = CAST(value AS UNSIGNED) + 1 WHERE `key` = 'revision'");
    await db.query("UPDATE metadata SET value = ? WHERE `key` = 'updatedAt'", [new Date().toISOString()]);
  });
}

export async function writeAccounts(db, accounts) {
  for (const item of accounts) {
    await db.query(
      'INSERT INTO accounts (id, username, email, role, status, data) VALUES (?, ?, ?, ?, ?, ?)',
      [item.id, item.username, item.email, item.role, item.status, JSON.stringify(item)]
    );
  }
}
