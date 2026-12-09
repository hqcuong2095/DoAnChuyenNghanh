import mysql from 'mysql2/promise';
import { config } from '../config/index.js';
import { schema } from './schema.js';

let database;

export async function initializeDatabase() {
  if (database) return database;
  if (!/^[A-Za-z0-9_$]+$/.test(config.database.name)) {
    throw new Error('MYSQL_DATABASE chỉ được chứa chữ cái, số, dấu gạch dưới hoặc dấu đô-la.');
  }

  const serverConnection = await mysql.createConnection({
    host: config.database.host,
    port: config.database.port,
    user: config.database.user,
    password: config.database.password
  });
  await serverConnection.query(
    `CREATE DATABASE IF NOT EXISTS \`${config.database.name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await serverConnection.end();

  database = mysql.createPool({
    host: config.database.host,
    port: config.database.port,
    user: config.database.user,
    password: config.database.password,
    database: config.database.name,
    connectionLimit: config.database.connectionLimit,
    waitForConnections: true,
    charset: 'utf8mb4'
  });
  for (const statement of schema) await database.query(statement);
  await database.query('ALTER TABLE accounts MODIFY email VARCHAR(191) NULL');
  return database;
}

export function getDatabase() {
  if (!database) throw new Error('MySQL chưa được khởi tạo.');
  return database;
}

export async function closeDatabase() {
  if (!database) return;
  await database.end();
  database = undefined;
}

export async function transaction(work) {
  const connection = await getDatabase().getConnection();
  try {
    await connection.beginTransaction();
    const result = await work(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
