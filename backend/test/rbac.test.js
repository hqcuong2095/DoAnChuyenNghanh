import test from 'node:test';
import assert from 'node:assert/strict';

test('sessions, data visibility and server-side roles', async t => {
  const previousEnvironment = {
    mysqlDatabase: process.env.MYSQL_DATABASE,
    nodeEnv: process.env.NODE_ENV,
    adminPassword: process.env.ADMIN_PASSWORD
  };
  process.env.MYSQL_DATABASE = process.env.MYSQL_TEST_DATABASE || 'datsan247_test';
  const [{ initializeDatabase, closeDatabase }, { saveState }, { migratePasswords }, { createApp }] = await Promise.all([
    import('../src/database/connection.js'), import('../src/features/state/stateService.js'),
    import('../src/features/auth/sessionService.js'), import('../src/app.js')
  ]);
  try {
    await initializeDatabase();
  } catch (error) {
    if (['ECONNREFUSED', 'ETIMEDOUT', 'ER_ACCESS_DENIED_ERROR'].includes(error.code)) {
      t.skip(`MySQL không khả dụng: ${error.code}`);
      return;
    }
    throw error;
  }
  await saveState({
    accounts: [{
      id: 'QT001', name: 'Quản trị viên', username: 'admin', email: 'admin@sanvui.sv', phone: '0908111222',
      role: 'admin', status: 'HOAT_DONG', password: 'admin'
    }],
    courts: [{
      id: 'court-1', name: 'Sân kiểm thử', type: 'Bóng đá 5 người', address: 'Địa chỉ kiểm thử', status: 'ACTIVE',
      slots: [{ id: 'slot-1', start: '18:00', end: '19:30', price: 450000, label: '18:00 – 19:30' }]
    }],
    deletedCourtIds: [],
    bookings: [],
    transactions: []
  });
  await migratePasswords();
  const server = createApp();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (path, body, cookie, method = body ? 'POST' : 'GET') => {
    const response = await fetch(`${base}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest', ...(cookie ? { Cookie: cookie } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {})
    });
    return { status: response.status, body: await response.json(), cookie: response.headers.get('set-cookie')?.split(';')[0] };
  };
  try {
    const publicData = await call('/api/state');
    assert.equal(publicData.status, 200);
    assert.deepEqual(publicData.body.accounts, []);
    assert.equal(publicData.body.bookings.length, 0);
    assert.equal(publicData.body.courts.length, 1);
    assert.equal(typeof publicData.body.revision, 'number');
    assert.ok(publicData.body.bookings.every(item => !item.customerId && !item.contact));
    assert.equal((await call('/api/state', {}, null, 'PUT')).status, 404);

    const admin = await call('/api/auth/login', { identity: 'admin@sanvui.sv', password: 'admin' });
    assert.equal(admin.status, 200);
    assert.equal(admin.body.accounts.length, 1);
    assert.equal(admin.body.account.role, 'admin');
    const customer = await call('/api/auth/register', { name: 'Nguyễn An', username: 'nguyenan', email: 'nguyenan@example.com', phone: '0901234567', password: 'customer123', role: 'admin' });
    assert.equal(customer.status, 201);
    assert.ok(customer.body.revision > publicData.body.revision);
    assert.equal(customer.body.account.role, 'customer');
    const adminAfterRegistration = await call('/api/state', null, admin.cookie);
    assert.equal(adminAfterRegistration.body.accounts.length, 2);
    const maintenance = await call('/api/actions', { type: 'court.status', payload: { id: 'court-1' } }, admin.cookie);
    assert.equal(maintenance.status, 200);
    assert.equal(maintenance.body.courts.find(court => court.id === 'court-1').status, 'MAINTENANCE');
    assert.equal((await call('/api/state')).body.courts.find(court => court.id === 'court-1').status, 'MAINTENANCE');
    const restoredCourt = await call('/api/actions', { type: 'court.status', payload: { id: 'court-1' } }, admin.cookie);
    assert.equal(restoredCourt.body.courts.find(court => court.id === 'court-1').status, 'ACTIVE');
    assert.ok(restoredCourt.body.revision > maintenance.body.revision);
    assert.ok(!JSON.stringify(customer.body).includes('passwordHash'));
    assert.equal((await call('/api/actions', { type: 'admin.create', payload: {} }, customer.cookie)).status, 403);
    assert.equal((await call('/api/actions', { type: 'court.delete', payload: { id: 'court-1' } }, customer.cookie)).status, 403);

    const futureDate = `${new Date().getUTCFullYear() + 2}-12-15`;
    const booking = await call('/api/actions', { type: 'booking.create', payload: {
      courtId: 'court-1', slotId: 'slot-1', date: futureDate, paymentMethod: 'CASH',
      contact: { name: 'Nguyễn An', phone: '0901234567', email: 'nguyenan@example.com' }
    } }, customer.cookie);
    assert.equal(booking.status, 200);
    const newBooking = booking.body.bookings.find(item => item.date === futureDate);
    assert.equal(newBooking.paymentStatus, 'CHUA_THANH_TOAN');
    assert.equal((await call('/api/auth/me', null, customer.cookie)).body.account.id, customer.body.account.id);

    const other = await call('/api/auth/register', { name: 'Minh Thu', username: 'minhthu', email: 'minhthu@example.com', phone: '0902345678', password: 'another123' });
    assert.equal(other.status, 201);
    const duplicate = await call('/api/actions', { type: 'booking.create', payload: {
      courtId: 'court-1', slotId: 'slot-1', date: futureDate, paymentMethod: 'CASH',
      contact: { name: 'Minh Thu', phone: '0902345678', email: 'minhthu@example.com' }
    } }, other.cookie);
    assert.equal(duplicate.status, 409);
    assert.equal((await call('/api/state', null, admin.cookie)).body.bookings.filter(item => item.date === futureDate).length, 1);
    assert.equal((await call('/api/actions', { type: 'booking.status', payload: { id: newBooking.id, status: 'DA_HUY', reason: 'test' } }, other.cookie)).status, 403);
    assert.equal((await call('/api/actions', { type: 'booking.status', payload: { id: newBooking.id, status: 'DA_XAC_NHAN' } }, admin.cookie)).status, 200);
    assert.equal((await call('/api/actions', { type: 'admin.toggle', payload: { id: customer.body.account.id } }, admin.cookie)).status, 200);
    assert.equal((await call('/api/auth/me', null, customer.cookie)).body.account, null);

    const registered = await call('/api/auth/register', { name: 'Người mới', username: 'newuser', email: 'new@example.com', phone: '0901000000', password: 'secret123', role: 'admin' });
    assert.equal(registered.status, 201);
    assert.equal(registered.body.account.role, 'customer');
    assert.equal((await call('/api/actions', { type: 'profile.password', payload: { currentPassword: 'wrong', newPassword: 'newsecret123' } }, registered.cookie)).status, 403);
    assert.equal((await call('/api/actions', { type: 'profile.password', payload: { currentPassword: 'secret123', newPassword: 'newsecret123' } }, registered.cookie)).status, 200);
    assert.equal((await call('/api/auth/login', { identity: 'newuser', password: 'secret123' })).status, 401);
    assert.equal((await call('/api/auth/login', { identity: 'newuser', password: 'newsecret123' })).status, 200);
    process.env.NODE_ENV = 'production';
    process.env.ADMIN_PASSWORD = 'test-admin-password-123';
    await migratePasswords();
    assert.equal((await call('/api/auth/login', { identity: 'admin@sanvui.sv', password: 'admin' })).status, 401);
    assert.equal((await call('/api/auth/login', { identity: 'admin@sanvui.sv', password: process.env.ADMIN_PASSWORD })).status, 200);
    assert.equal((await call('/api/auth/login', { identity: 'minhthu', password: 'demo123' })).status, 401);
  } finally {
    server.close();
    await closeDatabase();
    for (const [key, value] of [['MYSQL_DATABASE', previousEnvironment.mysqlDatabase], ['NODE_ENV', previousEnvironment.nodeEnv], ['ADMIN_PASSWORD', previousEnvironment.adminPassword]]) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
  }
});
