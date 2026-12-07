-- Tripwire Terminal tables (pledges, badges, verified burns).
--
-- Written idempotently on purpose: scripts/railway-db-migrate.mjs supports
-- databases that were originally created with `prisma db push`, so these
-- objects may already exist. Re-running must not fail a deploy.

-- CreateEnum
DO $$
BEGIN
    CREATE TYPE "TripwirePledgeStatus" AS ENUM ('ACTIVE', 'COMPLETED', 'BROKEN');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END
$$;

-- CreateTable
CREATE TABLE IF NOT EXISTS "TripwirePledge" (
    "id" TEXT NOT NULL,
    "wallet" TEXT NOT NULL,
    "durationDays" INTEGER NOT NULL,
    "status" "TripwirePledgeStatus" NOT NULL DEFAULT 'ACTIVE',
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endsAt" TIMESTAMP(3) NOT NULL,
    "startingBalance" TEXT NOT NULL,
    "completedAt" TIMESTAMP(3),
    "brokenAt" TIMESTAMP(3),
    "brokenTxHash" TEXT,
    "brokenReason" TEXT,
    "lastCheckedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TripwirePledge_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "TripwireBadge" (
    "id" TEXT NOT NULL,
    "wallet" TEXT NOT NULL,
    "badge" TEXT NOT NULL,
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "awardedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TripwireBadge_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "TripwireBurn" (
    "id" TEXT NOT NULL,
    "wallet" TEXT NOT NULL,
    "amountRaw" TEXT NOT NULL,
    "txHash" TEXT NOT NULL,
    "chainId" INTEGER NOT NULL DEFAULT 8453,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TripwireBurn_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "TripwirePledge_wallet_status_idx" ON "TripwirePledge"("wallet", "status");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "TripwirePledge_status_endsAt_idx" ON "TripwirePledge"("status", "endsAt");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "TripwireBadge_wallet_idx" ON "TripwireBadge"("wallet");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "TripwireBadge_wallet_badge_key" ON "TripwireBadge"("wallet", "badge");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "TripwireBurn_txHash_key" ON "TripwireBurn"("txHash");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "TripwireBurn_wallet_idx" ON "TripwireBurn"("wallet");
