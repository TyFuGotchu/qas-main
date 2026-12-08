-- Tripwire Sector Control tables: the live 5x5 grid, verified moves, hourly rounds.
--
-- Written idempotently on purpose: scripts/railway-db-migrate.mjs supports
-- databases that were originally created with `prisma db push`, so these
-- objects may already exist. Re-running must not fail a deploy.

-- CreateTable
CREATE TABLE IF NOT EXISTS "TripwireGridTile" (
    "tileId" TEXT NOT NULL,
    "ring" TEXT NOT NULL,
    "ownerWallet" TEXT,
    "ownerTierRank" INTEGER NOT NULL DEFAULT 0,
    "shieldAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "effectiveShield" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "mined" BOOLEAN NOT NULL DEFAULT false,
    "capturedAt" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TripwireGridTile_pkey" PRIMARY KEY ("tileId")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "TripwireGridAction" (
    "id" TEXT NOT NULL,
    "txHash" TEXT NOT NULL,
    "wallet" TEXT NOT NULL,
    "tileId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "burnedAmount" DOUBLE PRECISION NOT NULL,
    "roundNumber" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TripwireGridAction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "TripwireGridRound" (
    "roundNumber" INTEGER NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL,
    "endsAt" TIMESTAMP(3) NOT NULL,
    "winnerWallet" TEXT,
    "winnerTile" TEXT NOT NULL DEFAULT 'C3',
    "totalBurnedInRound" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "settled" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "TripwireGridRound_pkey" PRIMARY KEY ("roundNumber")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "TripwireGridAction_txHash_key" ON "TripwireGridAction"("txHash");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "TripwireGridAction_wallet_roundNumber_idx" ON "TripwireGridAction"("wallet", "roundNumber");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "TripwireGridAction_roundNumber_createdAt_idx" ON "TripwireGridAction"("roundNumber", "createdAt");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "TripwireGridRound_settled_roundNumber_idx" ON "TripwireGridRound"("settled", "roundNumber");
