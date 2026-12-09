export const config = {
  port: Number(process.env.PORT || 4000),
  database: {
    host: process.env.MYSQL_HOST || '127.0.0.1',
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    name: process.env.MYSQL_DATABASE || 'SanVIP',
    connectionLimit: Number(process.env.MYSQL_CONNECTION_LIMIT || 10)
  }
};
