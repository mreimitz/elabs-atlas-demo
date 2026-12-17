// Neon role pre-create, run by deploy/vercel/deploy.sh in the release's atlas-ops image
// (mounted read-only as /app/scripts/neon-roles.mjs, so `pg` resolves from /app/node_modules),
// before Atlas's `db-roles-managed.mjs --phase=roles`.
//
// Why: Neon's compute forwards every CREATE/ALTER ROLE to its control plane with the PASSWORD
// literal as typed, and the control plane accepts only plaintext ("Neon only supports being
// given plaintext passwords"; a refusal surfaces as sqlstate XX000). db-roles-managed.mjs
// creates roles with a pre-hashed SCRAM verifier, which Neon refuses. When a role already
// exists with the right attributes and its password logs in, the Atlas script creates nothing
// and sets no password, so creating the roles here first is enough. The upstream fix belongs
// in Atlas's db-roles-managed.mjs (a plaintext option for providers like Neon).
//
// What it does: only on Neon (the role neon_superuser exists; otherwise it does nothing and
// Atlas's own path runs), over verified TLS as ATLAS_DB_ADMIN_URL, it creates each missing role:
//   atlas_migrator, atlas_runtime, atlas_backup  LOGIN, plaintext password from the environment
//   atlas_audit_reader                           NOLOGIN, a random password nobody can use
// It never alters an existing role. Prints one JSON line with role names only, no value.
import { randomBytes } from "node:crypto";
import pg from "pg";

const LOGIN_ROLES = {
  atlas_migrator: "ATLAS_DB_MIGRATOR_PASSWORD",
  atlas_runtime: "ATLAS_DB_RUNTIME_PASSWORD",
  atlas_backup: "ATLAS_DB_BACKUP_PASSWORD",
};
const AUDIT_READER = "atlas_audit_reader";
// The attributes db-roles-managed.mjs gives these roles; it checks and corrects them anyway.
const LIMITS = "NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS";

const report = { neonRoles: "ok", created: [], present: [] };
const client = new pg.Client({
  connectionString: process.env.ATLAS_DB_ADMIN_URL,
  ssl: { rejectUnauthorized: true },
});
try {
  for (const key of Object.values(LOGIN_ROLES))
    if (!process.env[key]) throw new Error(`${key} is not set`);
  await client.connect();
  const neon = await client.query("SELECT 1 FROM pg_roles WHERE rolname = 'neon_superuser'");
  if (neon.rowCount === 0) {
    report.neonRoles = "skipped-not-neon";
  } else {
    const exists = async (role) =>
      (await client.query("SELECT 1 FROM pg_roles WHERE rolname = $1", [role])).rowCount > 0;
    for (const [role, key] of Object.entries(LOGIN_ROLES)) {
      if (await exists(role)) {
        report.present.push(role);
        continue;
      }
      await client.query(
        `CREATE ROLE ${role} LOGIN ${LIMITS} PASSWORD ${client.escapeLiteral(process.env[key])}`,
      );
      report.created.push(role);
    }
    if (await exists(AUDIT_READER)) {
      report.present.push(AUDIT_READER);
    } else {
      const unused = randomBytes(32).toString("base64url");
      await client.query(
        `CREATE ROLE ${AUDIT_READER} NOLOGIN ${LIMITS} PASSWORD ${client.escapeLiteral(unused)}`,
      );
      report.created.push(AUDIT_READER);
    }
  }
  console.log(JSON.stringify(report));
} catch (error) {
  console.log(
    JSON.stringify({
      neonRoles: "failed",
      created: report.created,
      sqlstate: error?.code ?? null,
      message: String(error?.message ?? "").slice(0, 200),
    }),
  );
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
