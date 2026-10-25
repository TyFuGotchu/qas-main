import { AccessCta } from "@/components/marketing/AccessCta";
import { ACCESS_PRICE } from "@/lib/site-ia";
import { SUPPORT_EMAIL } from "@/lib/support";

export default function UpgradePage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-slate-100">Full access</h1>
        <p className="mt-2 text-sm text-slate-400">
          {ACCESS_PRICE} per month for the Quicksilver Quant Protocol bot on TradeLocker.
          More bots are included as they are released.
        </p>
      </div>
      <AccessCta>Get Access</AccessCta>
      <p className="text-sm text-slate-500">Questions: {SUPPORT_EMAIL}</p>
    </div>
  );
}
