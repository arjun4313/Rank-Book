import { createHmac } from "node:crypto";
import { z } from "zod";
import { createSession } from "@/lib/auth";
import { verifyAdminPassword } from "@/lib/admin-password.mjs";
import { errorResponse, getPool } from "@/lib/db";
import { rejectCrossOrigin } from "@/lib/request-security";

const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
});
const dummyPasswordHash = `scrypt$${Buffer.alloc(16).toString("base64url")}$${Buffer.alloc(64).toString("base64url")}`;

export async function POST(request: Request) {
  try {
    const originFailure = rejectCrossOrigin(request);
    if (originFailure) return originFailure;
    const input = loginSchema.safeParse(await request.json());
    if (!input.success) return errorResponse("Enter a valid email address and password.", 400);

    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 32) throw new Error("JWT_SECRET must be configured with at least 32 characters");
    const email = input.data.email.toLowerCase();
    const emailHash = createHmac("sha256", secret).update(`admin-email:${email}`).digest("hex");
    const forwardedIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    const ipHash = forwardedIp
      ? createHmac("sha256", secret).update(`ip:${forwardedIp}`).digest("hex")
      : null;
    const pool = getPool();

    const [emailAttempts] = await pool.execute(
      "SELECT COUNT(*) AS count FROM admin_login_attempts WHERE email_hash = ? AND created_at > DATE_SUB(UTC_TIMESTAMP(3), INTERVAL 15 MINUTE)",
      [emailHash],
    );
    if (Number((emailAttempts as Array<{ count: number }>)[0]?.count ?? 0) >= 10) {
      return errorResponse("Too many sign-in attempts. Try again later.", 429);
    }
    if (ipHash) {
      const [ipAttempts] = await pool.execute(
        "SELECT COUNT(*) AS count FROM admin_login_attempts WHERE ip_hash = ? AND created_at > DATE_SUB(UTC_TIMESTAMP(3), INTERVAL 15 MINUTE)",
        [ipHash],
      );
      if (Number((ipAttempts as Array<{ count: number }>)[0]?.count ?? 0) >= 30) {
        return errorResponse("Too many sign-in attempts. Try again later.", 429);
      }
    }

    const [users] = await pool.execute(
      `SELECT u.id, u.password_hash
       FROM users u
       WHERE u.email = ? AND u.status = 'active' AND u.password_hash IS NOT NULL
         AND EXISTS (
           SELECT 1 FROM user_roles ur JOIN roles r ON r.id = ur.role_id
           WHERE ur.user_id = u.id AND r.name IN ('admin', 'owner')
         )
       LIMIT 1`,
      [email],
    );
    const user = (users as Array<{ id: string; password_hash: string }>)[0];
    const passwordMatches = await verifyAdminPassword(input.data.password, user?.password_hash ?? dummyPasswordHash);
    if (!user || !passwordMatches) {
      await pool.execute(
        "INSERT INTO admin_login_attempts (id, email_hash, ip_hash, created_at) VALUES (?, ?, ?, UTC_TIMESTAMP(3))",
        [crypto.randomUUID(), emailHash, ipHash],
      );
      await pool.execute("DELETE FROM admin_login_attempts WHERE created_at < DATE_SUB(UTC_TIMESTAMP(3), INTERVAL 1 DAY)");
      return errorResponse("Email or password is incorrect.", 401);
    }

    await pool.execute("DELETE FROM admin_login_attempts WHERE email_hash = ?", [emailHash]);
    await createSession(user.id);
    return Response.json({ authenticated: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Admin login failed", error);
    return errorResponse("Unable to sign in to the admin workspace.");
  }
}
