export async function readBookings(db) {
  const [rows] = await db.query('SELECT data FROM bookings ORDER BY row_id');
  return rows.map(row => JSON.parse(row.data));
}

export async function readTransactions(db) {
  const [rows] = await db.query('SELECT data FROM transactions ORDER BY row_id');
  return rows.map(row => JSON.parse(row.data));
}

export async function writeBookings(db, bookings, transactions) {
  for (const item of bookings) {
    await db.query(
      'INSERT INTO bookings (id, customer_id, court_id, booking_date, slot_id, status, payment_status, data) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [item.id, item.customerId, item.courtId, item.date, item.slotId, item.status, item.paymentStatus, JSON.stringify(item)]
    );
  }
  for (const item of transactions) {
    await db.query(
      'INSERT INTO transactions (id, booking_id, amount, status, data) VALUES (?, ?, ?, ?, ?)',
      [item.id, item.bookingId, item.amount, item.status, JSON.stringify(item)]
    );
  }
}
