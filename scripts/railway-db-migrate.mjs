/**
 * Railway pre-deploy.
 * Uses `prisma migrate deploy` and never `db push --accept-data-loss`.
 *
 * Databases created earlier with `db push` already have tables and no
 * `_prisma_migrations` row. The first run marks the baseline migration as
 * applied, then deploys. A brand-new database just runs migrate deploy.
 */
import { execSync } from "node:child_process";
import { PrismaClient } from "@prisma/client";

const BASELINE = "20261204120000_baseline";

function run(command) {
  execSync(command, { stdio: "inherit" });
}

async function baselineAlreadyApplied(prisma) {
  const rows = await prisma.$queryRawUnsafe(
    `SELECT to_regclass('public._prisma_migrations')::text AS migrations`
  );
  if (!rows[0]?.migrations) return false;

  const found = await prisma.$queryRaw`
    SELECT migration_name
    FROM "_prisma_migrations"
    WHERE migration_name = ${BASELINE}
    LIMIT 1
  `;
  return found.length > 0;
}

async function databaseAlreadyHasTables(prisma) {
  const rows = await prisma.$queryRawUnsafe(
    `SELECT to_regclass('public."User"')::text AS user_table`
  );
  return Boolean(rows[0]?.user_table);
}

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL is required for prisma migrate deploy.");
    process.exit(1);
  }

  const prisma = new PrismaClient();
  try {
    const hasTables = await databaseAlreadyHasTables(prisma);
    const applied = await baselineAlreadyApplied(prisma);
    if (hasTables && !applied) {
      console.log(
        `Existing database found. Marking ${BASELINE} applied without replaying CREATE statements.`
      );
      run(`npx prisma migrate resolve --applied ${BASELINE}`);
    }
  } finally {
    await prisma.$disconnect();
  }

  run("npx prisma migrate deploy");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
