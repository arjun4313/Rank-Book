import mysql from "mysql2/promise";
import { loadLocalEnv } from "./load-local-env.mjs";

await loadLocalEnv();
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("Set DATABASE_URL before migrating admin login.");
  process.exitCode = 1;
} else {
  const parsed = new URL(connectionString);
  const database = decodeURIComponent(parsed.pathname.replace(/^\//, ""));
  if (!database) throw new Error("DATABASE_URL must include the application database name.");
  const connection = await mysql.createConnection({
    host: parsed.hostname,
    port: parsed.port ? Number(parsed.port) : 3306,
    user: decodeURIComponent(parsed.username),
    password: decodeURIComponent(parsed.password),
    database,
    ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true },
    timezone: "Z",
  });

  try {
    const [columns] = await connection.execute(
      "SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'users' AND COLUMN_NAME = 'password_hash'",
      [database],
    );
    if (!columns.length) await connection.execute("ALTER TABLE users ADD COLUMN password_hash VARCHAR(255) NULL AFTER email");

    await connection.execute(
      `CREATE TABLE IF NOT EXISTS admin_login_attempts (
         id CHAR(36) PRIMARY KEY,
         email_hash CHAR(64) NOT NULL,
         ip_hash CHAR(64) NULL,
         created_at DATETIME(3) NOT NULL,
         INDEX idx_admin_login_email_created (email_hash, created_at),
         INDEX idx_admin_login_ip_created (ip_hash, created_at)
       ) ENGINE=InnoDB`,
    );
    console.log("Admin email/password login fields are ready.");
  } finally {
    await connection.end();
  }
}
