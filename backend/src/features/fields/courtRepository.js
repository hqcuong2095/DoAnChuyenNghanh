export async function readCourts(db) {
  const [rows] = await db.query('SELECT data FROM courts ORDER BY row_id');
  return rows.map(row => JSON.parse(row.data));
}

export async function readDeletedCourtIds(db) {
  const [rows] = await db.query('SELECT id FROM deleted_courts ORDER BY row_id');
  return rows.map(row => row.id);
}

export async function writeCourts(db, courts, deletedCourtIds) {
  for (const item of courts) {
    await db.query('INSERT INTO courts (id, status, data) VALUES (?, ?, ?)', [item.id, item.status, JSON.stringify(item)]);
  }
  for (const id of deletedCourtIds) {
    await db.query('INSERT INTO deleted_courts (id) VALUES (?)', [id]);
  }
}
