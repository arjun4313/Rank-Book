import { emitKeypressEvents } from "node:readline";
import mysql from "mysql2/promise";
import { hashAdminPassword } from "../src/lib/admin-password.mjs";
import { loadLocalEnv } from "./load-local-env.mjs";

function readHidden(prompt) {
  if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== "function") {
    throw new Error("Run this command from an interactive terminal so the password can be entered privately.");
  }

  return new Promise((resolve, reject) => {
    const input = process.stdin;
    emitKeypressEvents(input);
    input.setRawMode(true);
    input.resume();
    process.stdout.write(prompt);
    let value = "";

    function finish(error) {
      input.off("keypress", onKeypress);
      input.setRawMode(false);
      process.stdout.write("\n");
      if (error) reject(error);
      else resolve(value);
    }

    function onKeypress(character, key) {
      if (key.ctrl && key.name === "c") {
        finish(new Error("Admin setup cancelled."));
      } else if (key.name === "return" || key.name === "enter") {
        finish();
      } else if (key.name === "backspace") {
        value = value.slice(0, -1);
      } else if (character && !key.ctrl && value.length < 128) {
        value += character;
      }
    }

    input.on("keypress", onKeypress);
  });
}

async function setupAdminLogin() {
  await loadLocalEnv();
  const phone = process.argv[2];
  const email = process.argv[3]?.trim().toLowerCase();
  if (!phone || !/^\+[1-9]\d{7,14}$/.test(phone) || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Usage: npm run db:setup-admin-login -- +919876543210 admin@gmail.com");
  }
  if (!process.env.DATABASE_URL) throw new Error("Set DATABASE_URL in .env.local or .env before setting up admin login.");

  const password = await readHidden("Create a RANKBOOK admin password (minimum 12 characters): ");
  const confirmation = await readHidden("Confirm the RANKBOOK admin password: ");
  if (password.length < 12 || password.length > 128) throw new Error("Admin password must be between 12 and 128 characters.");
  if (password !== confirmation) throw new Error("The passwords do not match.");
  const passwordHash = await hashAdminPassword(password);

  const parsed = new URL(process.env.DATABASE_URL);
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
    if (!columns.length) throw new Error("Run npm run db:migrate-admin-login before setting admin credentials.");

    const [roles] = await connection.execute("SELECT id FROM roles WHERE name = 'admin' LIMIT 1");
    const adminRole = roles[0];
    if (!adminRole) throw new Error("The admin role is missing. Run npm run db:init first.");

    await connection.beginTransaction();
    try {
      const [users] = await connection.execute(
        "SELECT id FROM users WHERE phone_e164 = ? AND status = 'active' FOR UPDATE",
        [phone],
      );
      const user = users[0];
      if (!user) throw new Error("No active account exists for this phone. Sign in once, then retry.");

      await connection.execute("UPDATE users SET email = ?, password_hash = ?, updated_at = UTC_TIMESTAMP(3) WHERE id = ?", [
        email,
        passwordHash,
        user.id,
      ]);
      await connection.execute("INSERT IGNORE INTO user_roles (user_id, role_id) VALUES (?, ?)", [user.id, adminRole.id]);
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    }
    console.log("Admin email/password login is ready at /admin/login.");
  } finally {
    await connection.end();
  }
}

setupAdminLogin().catch((error) => {
  console.error(error instanceof Error ? error.message : "Could not set up admin login.");
  process.exitCode = 1;
});
