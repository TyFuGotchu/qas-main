"use client";

import { useCallback, useEffect, useState } from "react";
import { erc20Abi, parseUnits } from "viem";
import { base } from "wagmi/chains";
import {
  useConnection,
  useSwitchChain,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";
import { TRIPWIRE_BURN_ADDRESS, TRIPWIRE_TOKEN_ADDRESS } from "@/lib/tripwire/config";
import {
  CORE_TILE_ID,
  GRID_BURN_CAP_TOKENS,
  GRID_COLUMNS,
  GRID_REWARD_COPY,
  GRID_ROWS,
  MAX_ACTIONS_PER_WALLET_PER_ROUND,
  MINE_COST_TOKENS,
  MINE_MIN_TIER_RANK,
  MIN_FORTIFY_TOKENS,
  SHIELD_CAP_TOKENS,
  type GridActionKind,
  type GridActionResponse,
  type GridResponse,
  type GridRing,
  type GridState,
  type GridTileView,
} from "@/lib/tripwire/grid";
import { buildShareUrl, buildTerritoryShareText } from "@/lib/tripwire/share";
import { shortAddress } from "@/lib/tripwire/validation";
import { fetchJson } from "./api";
import { formatCompact } from "./format";
import { CHIP, LABEL, PANEL, PRIMARY, SECONDARY } from "./ui";
import type { TripwireWalletState } from "./types";

const RING_TILE: Record<GridRing, string> = {
  core: "border-[#F5C451]/60 bg-[#F5C451]/[0.08] shadow-[0_0_28px_-10px_rgba(245,196,81,0.8)]",
  inner: "border-[#4EA8FF]/35 bg-[#4EA8FF]/[0.05]",
  outer: "border-white/[0.1] bg-[#080B11]",
};

const RING_LEGEND: Array<{ ring: GridRing; label: string; dot: string }> = [
  { ring: "core", label: "Core · C3 · 5,000 to capture", dot: "bg-[#F5C451]" },
  { ring: "inner", label: "Inner Ring · 2,500", dot: "bg-[#4EA8FF]" },
  { ring: "outer", label: "Outer Perimeter · 1,000", dot: "bg-[#5B6472]" },
];

const ACTION_LABEL: Record<GridActionKind, string> = {
  capture: "Capture",
  fortify: "Fortify",
  mine: "Arm Mine",
};

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function formatCountdown(seconds: number | null): string {
  if (seconds === null) return "--:--";
  return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`;
}

function formatTokens(value: number): string {
  return Math.round(value).toLocaleString("en-US");
}

export function SectorGrid({ wallet }: { wallet: TripwireWalletState }) {
  const [grid, setGrid] = useState<GridState | null>(null);
  const [gridError, setGridError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [action, setAction] = useState<GridActionKind>("capture");
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hash, setHash] = useState<`0x${string}` | null>(null);
  const [pendingAction, setPendingAction] = useState<{
    tileId: string;
    action: GridActionKind;
  } | null>(null);
  const [recording, setRecording] = useState(false);
  const [now, setNow] = useState(0);

  const address = wallet.address;
  const refreshWallet = wallet.refresh;
  const decimals = wallet.decimals;

  const { chainId } = useConnection();
  const { mutate: switchChain, isPending: switching } = useSwitchChain();
  const { mutateAsync: writeContractAsync, isPending: writing } = useWriteContract();
  const { isLoading: confirming, isSuccess } = useWaitForTransactionReceipt({
    hash: hash ?? undefined,
  });

  const load = useCallback(async () => {
    try {
      const query = address ? `?wallet=${address}` : "";
      const data = await fetchJson<GridResponse>(`/api/tripwire/grid${query}`);
      if (data.grid) setGrid(data.grid);
      setGridError(null);
    } catch (cause) {
      setGridError(cause instanceof Error ? cause.message : "The sector grid is offline.");
    }
  }, [address]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const timer = setInterval(() => void load(), 8_000);
    return () => clearInterval(timer);
  }, [load]);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 1_000);
    return () => clearInterval(timer);
  }, []);

  const selectedTile: GridTileView | null =
    (selected ? grid?.tiles.find((tile) => tile.tileId === selected) : null) ?? null;

  useEffect(() => {
    if (!selectedTile) return;
    const owned = Boolean(address) && selectedTile.ownerWallet === address;
    setAction(owned ? "fortify" : "capture");
  }, [selectedTile?.tileId, selectedTile?.ownerWallet, address]);

  useEffect(() => {
    if (!isSuccess || !hash || !address || !pendingAction) return;

    let cancelled = false;

    async function record() {
      setRecording(true);
      try {
        const data = await fetchJson<GridActionResponse>("/api/tripwire/grid/action", {
          method: "POST",
          body: JSON.stringify({
            wallet: address,
            txHash: hash,
            tileId: pendingAction?.tileId,
            action: pendingAction?.action,
          }),
        });
        if (cancelled) return;
        if (data.grid) setGrid(data.grid);
        setNote(data.message ?? "Move confirmed on Base.");
        setError(null);
        setPendingAction(null);
        await refreshWallet();
        await load();
      } catch (cause) {
        if (cancelled) return;
        setError(cause instanceof Error ? cause.message : "The move could not be recorded.");
      } finally {
        if (!cancelled) setRecording(false);
      }
    }

    void record();

    return () => {
      cancelled = true;
    };
  }, [isSuccess, hash, address, pendingAction, refreshWallet, load]);

  const tierRank = grid?.wallet?.tierRank ?? wallet.tier.rank;
  const movesLeft = grid?.wallet?.actionsRemaining ?? MAX_ACTIONS_PER_WALLET_PER_ROUND;
  const secondsLeft = grid
    ? Math.max(0, Math.ceil((new Date(grid.round.endsAt).getTime() - (now || Date.now())) / 1000))
    : null;

  const ownedTile = Boolean(address) && selectedTile?.ownerWallet === address;
  const canFortify = Boolean(ownedTile) && (selectedTile?.shieldAmount ?? 0) < SHIELD_CAP_TOKENS;
  const canMine = Boolean(ownedTile) && !selectedTile?.mined && tierRank >= MINE_MIN_TIER_RANK;
  const coreNeedsInner =
    selectedTile?.tileId === CORE_TILE_ID && !(grid?.wallet?.ownsInnerRing ?? false);

  const available: Record<GridActionKind, boolean> = {
    capture: Boolean(selectedTile) && !ownedTile && !coreNeedsInner,
    fortify: canFortify,
    mine: canMine,
  };

  const cost = !selectedTile
    ? 0
    : action === "capture"
      ? selectedTile.nextCaptureCost
      : action === "fortify"
        ? MIN_FORTIFY_TOKENS
        : MINE_COST_TOKENS;

  const supplyPct = grid
    ? Math.min(100, (grid.totalBurnedAllTime / GRID_BURN_CAP_TOKENS) * 100)
    : 0;

  const busy = writing || confirming || switching || recording;
  const onWrongChain = wallet.isConnected && chainId !== base.id;

  async function sendMove() {
    setError(null);
    setNote(null);

    if (!wallet.address) {
      setError("Connect a Base wallet first.");
      return;
    }
    if (!selectedTile) return;

    if (chainId !== base.id) {
      switchChain({ chainId: base.id });
      return;
    }
    if (!available[action]) {
      setError("That move is not open on this tile.");
      return;
    }
    if (movesLeft <= 0) {
      setError("No moves left this round. The next round opens at the top of the hour.");
      return;
    }

    let value: bigint;
    try {
      value = parseUnits(String(Math.ceil(cost)), decimals);
    } catch {
      setError("The burn cost could not be read. Refresh and try again.");
      return;
    }

    if (value > wallet.balanceRaw) {
      setError("That burn is more than the connected wallet holds.");
      return;
    }

    try {
      const tx = await writeContractAsync({
        address: TRIPWIRE_TOKEN_ADDRESS,
        abi: erc20Abi,
        functionName: "transfer",
        args: [TRIPWIRE_BURN_ADDRESS, value],
      });
      setHash(tx);
      setPendingAction({ tileId: selectedTile.tileId, action });
      setNote("Burn submitted. Waiting for confirmation on Base.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message.split("\n")[0] : "The burn was rejected.");
    }
  }

  function shareTerritory() {
    if (!grid) return;
    const tile = selectedTile ?? grid.core;
    window.open(
      buildShareUrl(
        buildTerritoryShareText({
          tileId: tile.tileId,
          roundNumber: grid.round.roundNumber,
          shield: tile.shieldAmount,
        })
      ),
      "_blank",
      "noopener,noreferrer"
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className={LABEL}>Sector Control · Base · $TRIPWIRE</p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#F3F5F7]">
            Tripwire Sector Control — Live King of the Hill
          </h2>
          <p className="mt-1 max-w-2xl text-[12px] leading-relaxed text-[#9AA3B2]">
            Every move is a verified $TRIPWIRE micro-burn to the dead address. Hold C3 when the
            hour closes to take the Commander slot. Shields halve and mines clear every round.
          </p>
        </div>
        <button type="button" className={SECONDARY} onClick={shareTerritory} disabled={!grid}>
          Share Territory Capture to X
        </button>
      </div>

      <div className={`${PANEL} p-4`}>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <p className={LABEL}>Round #{grid?.round.roundNumber ?? "—"}</p>
            <p className="mt-1 font-mono text-2xl tabular-nums text-[#F3F5F7]">
              {formatCountdown(secondsLeft)}
            </p>
            <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[#5B6472]">
              Ends at the top of the UTC hour
            </p>
          </div>

          <div>
            <p className={LABEL}>Supply guardrail</p>
            <p className="mt-1 font-mono text-2xl tabular-nums text-[#F3F5F7]">
              {grid ? formatCompact(grid.totalBurnedAllTime) : "—"}
              <span className="text-[13px] text-[#5B6472]">
                {" "}/ {formatCompact(GRID_BURN_CAP_TOKENS)}
              </span>
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#1A2130]">
              <div
                className="h-full rounded-full bg-[#F5C451]"
                style={{ width: `${supplyPct}%` }}
              />
            </div>
            <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[#5B6472]">
              {grid
                ? `${formatCompact(grid.burnCapRemaining)} of the 5% cap left`
                : "Reading burn ledger…"}
            </p>
          </div>

          <div>
            <p className={LABEL}>Your moves this round</p>
            <p className="mt-1 font-mono text-2xl tabular-nums text-[#F3F5F7]">
              {movesLeft}
              <span className="text-[13px] text-[#5B6472]">
                {" "}/ {MAX_ACTIONS_PER_WALLET_PER_ROUND}
              </span>
            </p>
            <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[#5B6472]">
              {address
                ? `Rank ${tierRank > 0 ? tierRank : "—"} · ${grid?.wallet?.shieldMultiplier.toFixed(2) ?? "1.00"}x shield`
                : "Connect a wallet to play"}
            </p>
            {grid?.burnCapReached ? (
              <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[#F87171]">
                Burns paused — cap reached
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className={`${PANEL} p-4`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className={LABEL}>Tactical sector grid</p>
              <div className="flex flex-wrap gap-3">
                {RING_LEGEND.map((entry) => (
                  <span
                    key={entry.ring}
                    className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-[#7A8494]"
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${entry.dot}`} />
                    {entry.label}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-3 flex gap-1.5">
              <div className="flex w-3 flex-col justify-around pt-4 font-mono text-[8px] text-[#3F4653]">
                {GRID_ROWS.map((row) => (
                  <span key={row}>{row}</span>
                ))}
              </div>
              <div className="flex-1">
                <div className="mb-1 grid grid-cols-5 gap-1.5 sm:gap-2">
                  {GRID_COLUMNS.map((column) => (
                    <span
                      key={column}
                      className="text-center font-mono text-[8px] uppercase tracking-[0.2em] text-[#3F4653]"
                    >
                      {column}
                    </span>
                  ))}
                </div>
                <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                  {GRID_ROWS.flatMap((row) =>
                    GRID_COLUMNS.map((column) => {
                      const tileId = `${column}${row}`;
                      const tile = grid?.tiles.find((entry) => entry.tileId === tileId);
                      const ring = tile?.ring ?? "outer";
                      const isSelected = selected === tileId;
                      const isMine = Boolean(address) && tile?.ownerWallet === address;

                      return (
                        <button
                          key={tileId}
                          type="button"
                          onClick={() => setSelected(tileId)}
                          aria-label={`Sector ${tileId}`}
                          className={`relative aspect-square overflow-hidden rounded-[6px] border p-1 text-left transition-colors sm:p-1.5 ${
                            RING_TILE[ring]
                          } ${
                            isSelected
                              ? "ring-1 ring-[#7FE7DC] ring-offset-1 ring-offset-[#05070B]"
                              : "hover:border-[#7FE7DC]/40"
                          }`}
                        >
                          {ring === "core" ? (
                            <span className="pointer-events-none absolute inset-0 animate-pulse rounded-[5px] bg-[#F5C451]/[0.06]" />
                          ) : null}

                          <span className="relative flex items-center justify-between">
                            <span className="font-mono text-[9px] font-semibold tracking-[0.08em] text-[#E8EEF6] sm:text-[10px]">
                              {tileId}
                            </span>
                            {tile?.mined ? (
                              <span
                                title="Mine armed"
                                className="font-mono text-[8px] leading-none text-[#F87171]"
                              >
                                ▲
                              </span>
                            ) : null}
                          </span>

                          <span className="relative mt-1 block font-mono text-[8px] leading-tight text-[#7A8494] sm:text-[9px]">
                            {tile?.ownerWallet ? shortAddress(tile.ownerWallet, 3) : "open"}
                          </span>

                          <span className="relative mt-0.5 block font-mono text-[8px] leading-tight text-[#5B6472] sm:text-[9px]">
                            {tile ? `${formatCompact(tile.shieldAmount)} shield` : "—"}
                          </span>

                          {isMine ? (
                            <span className="absolute bottom-0.5 right-1 h-1 w-1 rounded-full bg-[#7FE7DC]" />
                          ) : null}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            <div className="mt-3 rounded-[6px] border border-[#F5C451]/20 bg-[#F5C451]/[0.04] px-3 py-2">
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#F5C451]">
                Core Commander · C3
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-[#E8EEF6]">
                {grid?.core.ownerWallet ? shortAddress(grid.core.ownerWallet, 6) : "Unclaimed"}
                <span className="text-[#5B6472]">
                  {" · "}
                  {grid ? `${formatTokens(grid.core.shieldAmount)} shield` : "—"}
                  {grid?.core.mined ? " · mine armed" : ""}
                </span>
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className={`${PANEL} p-4`}>
            <p className={LABEL}>Tile inspector</p>

            {!selectedTile ? (
              <p className="mt-2 text-[12px] leading-relaxed text-[#9AA3B2]">
                Pick a sector to see its owner, shield, and the exact $TRIPWIRE burn the next move
                costs.
              </p>
            ) : (
              <div className="mt-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-lg font-semibold tracking-tight text-[#F3F5F7]">
                      Sector {selectedTile.tileId}
                    </p>
                    <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#7A8494]">
                      {selectedTile.ring} ring
                    </p>
                  </div>
                  <span className={CHIP}>
                    {selectedTile.shieldAmount >= SHIELD_CAP_TOKENS ? "shield cap" : "contestable"}
                  </span>
                </div>

                <dl className="mt-3 grid grid-cols-2 gap-2 font-mono text-[10px]">
                  <div>
                    <dt className="text-[#5B6472]">Owner</dt>
                    <dd className="truncate text-[#E8EEF6]">
                      {selectedTile.ownerWallet ? shortAddress(selectedTile.ownerWallet, 6) : "Unowned"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#5B6472]">Shield</dt>
                    <dd className="text-[#E8EEF6]">
                      {formatTokens(selectedTile.shieldAmount)} / {formatCompact(SHIELD_CAP_TOKENS)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#5B6472]">Effective shield</dt>
                    <dd className="text-[#E8EEF6]">{formatTokens(selectedTile.effectiveShield)}</dd>
                  </div>
                  <div>
                    <dt className="text-[#5B6472]">Owner tier bonus</dt>
                    <dd className="text-[#E8EEF6]">{selectedTile.shieldMultiplier.toFixed(2)}x</dd>
                  </div>
                  <div>
                    <dt className="text-[#5B6472]">Mine</dt>
                    <dd className={selectedTile.mined ? "text-[#F87171]" : "text-[#E8EEF6]"}>
                      {selectedTile.mined ? "Armed · +1,500 to flip" : "None"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#5B6472]">Moves left</dt>
                    <dd className="text-[#E8EEF6]">{movesLeft} / 5</dd>
                  </div>
                </dl>

                {selectedTile.tileId === CORE_TILE_ID ? (
                  <p
                    className={`mt-3 rounded-[6px] border px-3 py-2 font-mono text-[9px] leading-relaxed tracking-[0.06em] ${
                      grid?.wallet?.ownsInnerRing
                        ? "border-[#34D399]/25 bg-[#34D399]/[0.05] text-[#34D399]"
                        : "border-[#F87171]/25 bg-[#F87171]/[0.05] text-[#F87171]"
                    }`}
                  >
                    {grid?.wallet?.ownsInnerRing
                      ? "Adjacency cleared: you hold an Inner Ring tile, so C3 is attackable."
                      : "Adjacency required: own at least one Inner Ring tile (B2–B4, C2, C4, D2–D4) before attacking C3."}
                  </p>
                ) : null}

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(["capture", "fortify", "mine"] as GridActionKind[]).map((kind) => {
                    const enabled = available[kind];
                    return (
                      <button
                        key={kind}
                        type="button"
                        onClick={() => setAction(kind)}
                        disabled={!enabled}
                        className={`inline-flex h-8 items-center rounded-[4px] border px-2.5 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors ${
                          action === kind
                            ? "border-[#7FE7DC]/50 bg-[#101820] text-[#7FE7DC]"
                            : "border-white/[0.12] text-[#9AA3B2] hover:border-[#7FE7DC]/40"
                        } disabled:cursor-not-allowed disabled:opacity-35`}
                      >
                        {ACTION_LABEL[kind]}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 rounded-[6px] border border-white/[0.08] bg-[#070A0F] px-3 py-2">
                  <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#5B6472]">
                    Required burn
                  </p>
                  <p className="mt-0.5 font-mono text-lg tabular-nums text-[#F3F5F7]">
                    {formatTokens(cost)} <span className="text-[10px] text-[#7A8494]">$TRIPWIRE</span>
                  </p>
                  <p className="mt-0.5 font-mono text-[9px] leading-relaxed tracking-[0.06em] text-[#5B6472]">
                    {action === "capture"
                      ? "Burns the attacker's tokens to the dead address and seeds the tile shield."
                      : action === "fortify"
                        ? `Adds to the shield, capped at ${formatCompact(SHIELD_CAP_TOKENS)}.`
                        : `Arms one mine on a tile you hold. Flips cost +${formatTokens(1_500)}.`}
                  </p>
                </div>

                <button
                  type="button"
                  className={`${PRIMARY} mt-3 w-full`}
                  onClick={() => void sendMove()}
                  disabled={!wallet.isConnected || busy || !available[action] || movesLeft <= 0}
                >
                  {!wallet.isConnected
                    ? "Connect a Base wallet"
                    : onWrongChain
                      ? "Switch to Base"
                      : switching
                        ? "Switching…"
                        : writing
                          ? "Confirm in wallet…"
                          : confirming || recording
                            ? "Verifying on Base…"
                            : `Burn ${formatTokens(cost)} to ${ACTION_LABEL[action]}`}
                </button>

                {hash ? (
                  <a
                    href={`https://basescan.org/tx/${hash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 block font-mono text-[9px] uppercase tracking-[0.12em] text-[#7FE7DC] hover:underline"
                  >
                    View burn on Basescan
                  </a>
                ) : null}

                {note ? (
                  <p className="mt-2 text-[11px] leading-relaxed text-[#7FE7DC]">{note}</p>
                ) : null}
                {error ? <p className="mt-2 text-[11px] leading-relaxed text-[#F87171]">{error}</p> : null}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className={`${PANEL} p-4`}>
          <div className="flex items-center justify-between">
            <p className={LABEL}>Live battle feed</p>
            <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#5B6472]">
              8s refresh
            </span>
          </div>
          <ul className="mt-2 divide-y divide-white/[0.05]">
            {grid && grid.actions.length > 0 ? (
              grid.actions.map((entry) => (
                <li key={entry.id} className="flex items-center justify-between gap-2 py-1.5">
                  <span className="truncate font-mono text-[10px] text-[#C9C2D6]">
                    <span className="text-[#7FE7DC]">{shortAddress(entry.wallet, 3)}</span>{" "}
                    {entry.action} {entry.tileId}
                  </span>
                  <span className="shrink-0 font-mono text-[10px] text-[#7A8494]">
                    {formatTokens(entry.burnedAmount)}
                  </span>
                </li>
              ))
            ) : (
              <li className="py-3 font-mono text-[10px] uppercase tracking-[0.12em] text-[#5B6472]">
                No verified moves yet. The first burn claims a sector.
              </li>
            )}
          </ul>
        </div>

        <div className={`${PANEL} p-4`}>
          <p className={LABEL}>Hall of Commanders</p>
          <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.12em] text-[#5B6472]">
            Most C3 rounds won · total $TRIPWIRE burned
          </p>
          <ul className="mt-2 divide-y divide-white/[0.05]">
            {grid && grid.commanders.length > 0 ? (
              grid.commanders.map((entry, index) => (
                <li
                  key={entry.wallet}
                  className="flex items-center justify-between gap-2 py-1.5 font-mono text-[10px]"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="text-[#3F4653]">{index + 1}</span>
                    <span className="truncate text-[#E8EEF6]">{shortAddress(entry.wallet, 6)}</span>
                  </span>
                  <span className="shrink-0 text-[#7A8494]">
                    {entry.coreWins} {entry.coreWins === 1 ? "round" : "rounds"} ·{" "}
                    {formatCompact(entry.totalBurned)} burned
                  </span>
                </li>
              ))
            ) : (
              <li className="py-3 font-mono text-[10px] uppercase tracking-[0.12em] text-[#5B6472]">
                No commanders crowned yet
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="rounded-[12px] border border-[#7FE7DC]/20 bg-[#7FE7DC]/[0.03] px-4 py-3">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#7FE7DC]">
          Reward · software utility only
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-[#C9C2D6]">{GRID_REWARD_COPY}</p>
        <p className="mt-1.5 font-mono text-[9px] leading-relaxed tracking-[0.06em] text-[#5B6472]">
          Guardrails: {formatCompact(SHIELD_CAP_TOKENS)} max shield per tile ·{" "}
          {MAX_ACTIONS_PER_WALLET_PER_ROUND} moves per wallet per round ·{" "}
          {formatCompact(GRID_BURN_CAP_TOKENS)} global burn circuit breaker (
          {((GRID_BURN_CAP_TOKENS / 1_000_000_000) * 100).toFixed(0)}% of supply) · mines at Tier{" "}
          {MINE_MIN_TIER_RANK}+.
        </p>
      </div>

      {gridError ? (
        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#F87171]">
          {gridError}
        </p>
      ) : null}
    </section>
  );
}
