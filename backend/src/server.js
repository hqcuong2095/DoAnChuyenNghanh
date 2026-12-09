import { createApp } from './app.js';
import { config } from './config/index.js';
import { initializeDatabase } from './database/connection.js';
import { migratePasswords } from './features/auth/sessionService.js';

await initializeDatabase();
await migratePasswords();

createApp().listen(config.port, () => {
  console.log(`SanVIP backend đang chạy tại cổng ${config.port}`);
});
