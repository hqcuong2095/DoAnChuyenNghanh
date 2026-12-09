const tableOptions = 'ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci';

export const schema = [
  `CREATE TABLE IF NOT EXISTS metadata (
    \`key\` VARCHAR(64) PRIMARY KEY,
    value TEXT NOT NULL
  ) ${tableOptions}`,
  `CREATE TABLE IF NOT EXISTS accounts (
    row_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT UNIQUE,
    id VARCHAR(191) PRIMARY KEY,
    username VARCHAR(191) NOT NULL UNIQUE,
    email VARCHAR(191) NULL UNIQUE,
    role VARCHAR(32) NOT NULL,
    status VARCHAR(32) NOT NULL,
    data LONGTEXT NOT NULL
  ) ${tableOptions}`,
  `CREATE TABLE IF NOT EXISTS sessions (
    token_hash CHAR(64) PRIMARY KEY,
    account_id VARCHAR(191) NOT NULL,
    expires_at BIGINT NOT NULL,
    INDEX sessions_account_id_idx (account_id),
    CONSTRAINT sessions_account_fk FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
  ) ${tableOptions}`,
  `CREATE TABLE IF NOT EXISTS courts (
    row_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT UNIQUE,
    id VARCHAR(191) PRIMARY KEY,
    status VARCHAR(32) NOT NULL,
    data LONGTEXT NOT NULL
  ) ${tableOptions}`,
  `CREATE TABLE IF NOT EXISTS deleted_courts (
    row_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT UNIQUE,
    id VARCHAR(191) PRIMARY KEY
  ) ${tableOptions}`,
  `CREATE TABLE IF NOT EXISTS bookings (
    row_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT UNIQUE,
    id VARCHAR(191) PRIMARY KEY,
    customer_id VARCHAR(191) NOT NULL,
    court_id VARCHAR(191) NOT NULL,
    booking_date DATE NOT NULL,
    slot_id VARCHAR(191) NOT NULL,
    status VARCHAR(32) NOT NULL,
    payment_status VARCHAR(32) NOT NULL,
    data LONGTEXT NOT NULL,
    active_slot_key VARCHAR(255) GENERATED ALWAYS AS (
      IF(status NOT IN ('TU_CHOI', 'DA_HUY'), CONCAT(court_id, '#', booking_date, '#', slot_id), NULL)
    ) STORED,
    UNIQUE KEY unique_active_booking_slot (active_slot_key),
    INDEX bookings_customer_id_idx (customer_id),
    INDEX bookings_court_id_idx (court_id),
    CONSTRAINT bookings_customer_fk FOREIGN KEY (customer_id) REFERENCES accounts(id),
    CONSTRAINT bookings_court_fk FOREIGN KEY (court_id) REFERENCES courts(id)
  ) ${tableOptions}`,
  `CREATE TABLE IF NOT EXISTS transactions (
    row_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT UNIQUE,
    id VARCHAR(191) PRIMARY KEY,
    booking_id VARCHAR(191) NOT NULL UNIQUE,
    amount INT UNSIGNED NOT NULL,
    status VARCHAR(32) NOT NULL,
    data LONGTEXT NOT NULL,
    CONSTRAINT transactions_booking_fk FOREIGN KEY (booking_id) REFERENCES bookings(id)
  ) ${tableOptions}`
];
