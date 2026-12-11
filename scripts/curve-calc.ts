import { buildCurve, costFromZero } from "../packages/core/src/curve";
import {
  COMPARE_START_PRICES,
  MINT_FINAL_MULTIPLE,
  MINT_MAX_SUPPLY,
  MINT_RESERVE_DECIMALS,
  MINT_RESERVE_SYMBOL,
  MINT_RESERVE_TOKEN,
  MINT_ROYALTY_MINT,
  MINT_START_PRICE,
  MINT_STEPS,
  TIER_AMOUNTS,
} from "../src/config/mintclub";

function money(value: number): string {
  if (value >= 100) return value.toFixed(2);
  if (value >= 1) return value.toFixed(4);
  return value.toFixed(6);
}

const steps = buildCurve({
  startPrice: MINT_START_PRICE,
  steps: MINT_STEPS,
  finalMultiple: MINT_FINAL_MULTIPLE,
  maxSupply: MINT_MAX_SUPPLY,
});

console.log(`Reserve ${MINT_RESERVE_SYMBOL} ${MINT_RESERVE_TOKEN} (${MINT_RESERVE_DECIMALS} decimals)`);
console.log(`Max supply ${MINT_MAX_SUPPLY.toLocaleString("en-US")}  steps ${MINT_STEPS}  final/start ${MINT_FINAL_MULTIPLE}x`);
console.log("Price is constant inside a step. Royalty is not included in the curve reserve.");
console.log("");
console.log("step\tsupplyEnd\tprice\tstepReserve\tcumulative");
for (const row of steps) {
  console.log(
    `${row.step}\t${Math.round(row.supplyEnd)}\t${row.price.toFixed(8)}\t${money(row.stepReserve)}\t${money(row.cumulative)}`
  );
}

console.log("");
console.log("Tokens from zero. First number is curve reserve. Second adds the 1% mint royalty the buyer pays.");
for (const start of COMPARE_START_PRICES) {
  const curve = buildCurve({
    startPrice: start,
    steps: MINT_STEPS,
    finalMultiple: MINT_FINAL_MULTIPLE,
    maxSupply: MINT_MAX_SUPPLY,
  });
  console.log(`\nstart price ${start} ${MINT_RESERVE_SYMBOL}`);
  for (const amount of TIER_AMOUNTS) {
    const reserve = costFromZero(curve, amount);
    const withRoyalty = reserve * (1 + MINT_ROYALTY_MINT);
    console.log(`  ${amount.toLocaleString("en-US")}  reserve ${money(reserve)}  with 1% mint royalty ${money(withRoyalty)}`);
  }
}
console.log("\nThe 1% figure is a creator royalty on mint and on burn. It is not holder income.");
console.log(`Default start used for the step table: ${MINT_START_PRICE}`);
