export interface CurveInput {
  startPrice: number;
  steps?: number;
  finalMultiple?: number;
  maxSupply?: number;
}

export interface CurveStep {
  step: number;
  supplyEnd: number;
  price: number;
  stepReserve: number;
  cumulative: number;
}

/**
 * Mint Club stepped curve. Price is constant inside a step.
 * Step 1 is the start price. The last step is startPrice * finalMultiple.
 * Reserve cost is price times tokens, before the creator royalty.
 */
export function buildCurve(input: CurveInput): CurveStep[] {
  const steps = input.steps ?? 24;
  const multiple = input.finalMultiple ?? 100;
  const maxSupply = input.maxSupply ?? 1_000_000_000;
  if (steps < 1) throw new Error("steps must be >= 1");
  if (input.startPrice <= 0) throw new Error("start price must be positive");
  const rows: CurveStep[] = [];
  let previous = 0;
  let cumulative = 0;
  for (let step = 1; step <= steps; step++) {
    const supplyEnd = (maxSupply * step) / steps;
    const width = supplyEnd - previous;
    const t = steps === 1 ? 0 : (step - 1) / (steps - 1);
    const price = input.startPrice * Math.pow(multiple, t);
    const stepReserve = width * price;
    cumulative += stepReserve;
    rows.push({ step, supplyEnd, price, stepReserve, cumulative });
    previous = supplyEnd;
  }
  return rows;
}

export function costFromZero(rows: CurveStep[], amount: number): number {
  let left = amount;
  let previous = 0;
  let cost = 0;
  for (const row of rows) {
    const width = row.supplyEnd - previous;
    const take = Math.min(left, width);
    cost += take * row.price;
    left -= take;
    previous = row.supplyEnd;
    if (left <= 1e-9) break;
  }
  if (left > 1e-6) throw new Error("amount exceeds max supply");
  return cost;
}
