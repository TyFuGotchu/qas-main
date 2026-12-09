import { fetchBaseScanContractInfo, hasBaseScanKey } from "./basescan";
import { LP_V4_STATUS_LABEL, TRIPWIRE_CHAIN_ID } from "./config";
import { fetchPoolVenue } from "./dexscreener";
import { fetchGoPlusSecurity } from "./goplus";
import { computeRisk, metricsToRiskInput, type RiskInput } from "./risk";
import { readTokenMetadata } from "./rpc";
import { buildShareText, buildShareUrl } from "./share";
import type { ScanResult, TokenMetrics } from "./types";

export class ScanError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "ScanError";
    this.status = status;
  }
}

export async function scanToken(address: `0x${string}`): Promise<ScanResult> {
  const warnings: string[] = [];

  const [goplus, contract, source, venue] = await Promise.all([
    fetchGoPlusSecurity(address).catch(() => null),
    readTokenMetadata(address).catch(() => null),
    fetchBaseScanContractInfo(address).catch(() => null),
    fetchPoolVenue(address).catch(() => null),
  ]);

  const lpVenue = venue?.uniswapV4 ? "uniswap-v4" : goplus ? "standard" : "unknown";

  if (!contract && !goplus) {
    throw new ScanError(
      "Tripwire could not reach Base data for that address. Try again in a moment.",
      502
    );
  }

  if (contract && !contract.isContract) {
    throw new ScanError("No contract is deployed at that address on Base.", 404);
  }

  const metrics: TokenMetrics = {
    name: contract?.name ?? null,
    symbol: contract?.symbol ?? null,
    decimals: contract?.decimals ?? 18,
    totalSupply: contract?.totalSupply ?? null,
    holderCount: goplus?.holderCount ?? null,
    buyTaxPct: goplus?.buyTaxPct ?? null,
    sellTaxPct: goplus?.sellTaxPct ?? null,
    lpLockedPct: goplus?.lpLockedPct ?? null,
    lpVenue,
    ownerAddress: goplus?.ownerAddress ?? contract?.ownerAddress ?? null,
    creatorAddress: goplus?.creatorAddress ?? source?.creator ?? null,
    verifiedSource: source ? source.verified : null,
    proxy: goplus?.proxy ?? source?.proxy ?? null,
    contractName: source?.contractName ?? null,
    isContract: contract ? contract.isContract : true,
    honeypot: goplus?.honeypot ?? null,
    canBuy: goplus ? (goplus.cannotBuy === null ? null : !goplus.cannotBuy) : null,
    canSellAll: goplus ? (goplus.cannotSellAll === null ? null : !goplus.cannotSellAll) : null,
  };

  const creatorIsOwner =
    metrics.creatorAddress !== null &&
    metrics.ownerAddress !== null &&
    metrics.creatorAddress === metrics.ownerAddress &&
    metrics.ownerAddress !== "0x0000000000000000000000000000000000000000";

  const riskExtras: Omit<
    RiskInput,
    | "honeypot"
    | "cannotBuy"
    | "cannotSellAll"
    | "buyTaxPct"
    | "sellTaxPct"
    | "holderCount"
    | "lpLockedPct"
    | "verifiedSource"
    | "proxy"
  > = {
    openSource: goplus?.openSource ?? source?.verified ?? null,
    mintable: goplus?.mintable ?? null,
    ownerChangeBalance: goplus?.ownerChangeBalance ?? null,
    hiddenOwner: goplus?.hiddenOwner ?? null,
    canTakeBackOwnership: goplus?.canTakeBackOwnership ?? null,
    selfdestruct: goplus?.selfdestruct ?? null,
    transferPausable: goplus?.transferPausable ?? null,
    blacklist: goplus?.blacklist ?? null,
    tradingCooldown: goplus?.tradingCooldown ?? null,
    antiWhaleModifiable: goplus?.antiWhaleModifiable ?? null,
    creatorIsOwner,
  };

  const risk = computeRisk(metricsToRiskInput(metrics, riskExtras));

  if (!goplus) {
    warnings.push(
      "GoPlus did not return contract checks. The score only reflects the checks that ran, so treat it as incomplete."
    );
  }
  if (!hasBaseScanKey()) {
    warnings.push(
      "BASESCAN_API_KEY is not set, so source verification and deployer reads are limited."
    );
  }
  if (!contract) {
    warnings.push("Base RPC did not return token metadata or supply.");
  }
  if (lpVenue === "uniswap-v4") {
    warnings.push(
      `${LP_V4_STATUS_LABEL}. Uniswap v4 liquidity is an NFT position in the PoolManager, so LP lock percentages from ERC-20 holder data do not apply.`
    );
  } else if (goplus && goplus.lpLockedPct === null) {
    warnings.push("LP lock data was not available for this contract.");
  }

  const shareText = buildShareText({
    address,
    score: risk.score,
    level: risk.level,
  });

  return {
    address,
    chainId: TRIPWIRE_CHAIN_ID,
    score: risk.score,
    level: risk.level,
    verdict: risk.verdict,
    flags: risk.flags,
    metrics,
    sources: {
      goplus: goplus !== null,
      basescan: source !== null,
      rpc: contract !== null,
    },
    warnings,
    scannedAt: new Date().toISOString(),
    shareText,
    shareUrl: buildShareUrl(shareText),
  };
}
