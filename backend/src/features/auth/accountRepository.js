export async function readAccounts(db) {
  const [rows] = await db.query('SELECT data FROM accounts ORDER BY row_id');
  return rows.map(row => JSON.parse(row.data));
}

export async function writeAccounts(db, accounts) {
  for (const item of accounts) {
    await db.query(
      'INSERT INTO accounts (id, username, email, role, status, data) VALUES (?, ?, ?, ?, ?, ?)',
      [item.id, item.username, item.email, item.role, item.status, JSON.stringify(item)]
    );
  }
}
