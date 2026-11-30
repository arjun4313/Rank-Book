import mysql from "mysql2/promise";
import { loadLocalEnv } from "./load-local-env.mjs";

await loadLocalEnv();
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("Set DATABASE_URL before migrating mentorship.");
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
    const [tables] = await connection.execute(
      "SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = ? AND TABLE_NAME IN ('mentor_profiles', 'mentorship_applications', 'users')",
      [database],
    );
    const availableTables = new Set(tables.map((row) => row.TABLE_NAME));
    if (!availableTables.has("users") || !availableTables.has("mentor_profiles") || !availableTables.has("mentorship_applications")) {
      throw new Error("Mentorship base tables are missing. Run npm run db:init against the authorized application database first.");
    }

    const [columns] = await connection.execute(
      "SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'mentor_profiles'",
      [database],
    );
    const existingColumns = new Set(columns.map((row) => row.COLUMN_NAME));
    const additions = [
      ["seo_title", "ALTER TABLE mentor_profiles ADD COLUMN seo_title VARCHAR(180) NULL"],
      ["seo_description", "ALTER TABLE mentor_profiles ADD COLUMN seo_description VARCHAR(320) NULL"],
      ["weekly_availability", "ALTER TABLE mentor_profiles ADD COLUMN weekly_availability JSON NULL"],
      ["user_id", "ALTER TABLE mentor_profiles ADD COLUMN user_id CHAR(36) NULL UNIQUE"],
    ];
    for (const [column, statement] of additions) {
      if (!existingColumns.has(column)) await connection.execute(statement);
    }
    const [constraints] = await connection.execute(
      `SELECT CONSTRAINT_NAME FROM information_schema.KEY_COLUMN_USAGE
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'mentor_profiles'
         AND CONSTRAINT_NAME = 'fk_mentor_user'`,
      [database],
    );
    if (!constraints.length) {
      await connection.execute(
        "ALTER TABLE mentor_profiles ADD CONSTRAINT fk_mentor_user FOREIGN KEY (user_id) REFERENCES users(id)",
      );
    }

    await connection.execute(
      `CREATE TABLE IF NOT EXISTS mentorship_photos (
         id CHAR(36) PRIMARY KEY,
         owner_user_id CHAR(36) NOT NULL,
         mime_type ENUM('image/jpeg','image/png','image/webp') NOT NULL,
         image_data MEDIUMBLOB NOT NULL,
         created_at DATETIME(3) NOT NULL,
         CONSTRAINT fk_mentorship_photo_owner FOREIGN KEY (owner_user_id) REFERENCES users(id),
         INDEX idx_mentorship_photos_owner (owner_user_id, created_at)
       ) ENGINE=InnoDB`,
    );
    console.log("Mentorship tables and profile fields are ready.");
  } finally {
    await connection.end();
  }
}
