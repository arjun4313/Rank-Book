import mysql from "mysql2/promise";
import { loadLocalEnv } from "./load-local-env.mjs";

async function grantAdmin() {
  await loadLocalEnv();
  const phone = process.argv[2];
  if (!phone || !/^\+[1-9]\d{7,14}$/.test(phone)) {
    throw new Error("Usage: npm run db:grant-admin -- +919876543210");
  }
  if (!process.env.DATABASE_URL) {
    throw new Error("Set DATABASE_URL in .env.local or .env before granting administrator access.");
  }

  const parsed = new URL(process.env.DATABASE_URL);
  const connection = await mysql.createConnection({
    host: parsed.hostname,
    port: parsed.port ? Number(parsed.port) : 3306,
    user: decodeURIComponent(parsed.username),
    password: decodeURIComponent(parsed.password),
    database: decodeURIComponent(parsed.pathname.replace(/^\//, "")),
    ssl: {
      minVersion: "TLSv1.2",
      rejectUnauthorized: true,
    },
    timezone: "Z",
  });

  try {
    const [users] = await connection.execute(
      "SELECT id FROM users WHERE phone_e164 = ? AND status = 'active'",
      [phone],
    );
    const user = users[0];
    if (!user) {
      throw new Error("No active account exists for this phone. Sign in once, then run this command.");
    }

    const [result] = await connection.execute(
      "INSERT IGNORE INTO user_roles (user_id, role_id) SELECT ?, id FROM roles WHERE name = 'admin'",
      [user.id],
    );
    if (result.affectedRows === 0) {
      const [roles] = await connection.execute("SELECT id FROM user_roles WHERE user_id = ? AND role_id = (SELECT id FROM roles WHERE name = 'admin')", [user.id]);
      if (roles.length === 0) throw new Error("The admin role is missing. Run npm run db:init first.");
    }

    console.log("Administrator role granted.");
  } finally {
    await connection.end();
  }
}

grantAdmin().catch((error) => {
  console.error(error instanceof Error ? error.message : "Could not grant administrator access.");
  process.exitCode = 1;
});
