import assert from "node:assert/strict";
import test from "node:test";
import { hashAdminPassword, verifyAdminPassword } from "../src/lib/admin-password.mjs";

test("admin passwords are salted and verify only against the original password", async () => {
  const password = "a secure RANKBOOK admin password";
  const firstHash = await hashAdminPassword(password);
  const secondHash = await hashAdminPassword(password);

  assert.notEqual(firstHash, secondHash);
  assert.equal(await verifyAdminPassword(password, firstHash), true);
  assert.equal(await verifyAdminPassword("different password", firstHash), false);
});

test("malformed admin password hashes are rejected", async () => {
  assert.equal(await verifyAdminPassword("password", "invalid"), false);
  assert.equal(await verifyAdminPassword("password", "scrypt$bad$hash"), false);
});
