import { PRODUCT_PLANS, VIP_PLANS, formatNaira, type Plan } from "@/lib/plans";
import { Link } from "@tanstack/react-router";
import { Sparkles, Crown } from "lucide-react";

function PlanTable({ plans, header }: { plans: Plan[]; header: string }) {
  return (
    <>
      {/* Desktop table */}
      <div className="hidden md:block glass overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gradient-to-r from-primary/40 to-secondary/30 text-left">
              <th className="px-6 py-4 font-semibold">{header}</th>
              <th className="px-6 py-4 font-semibold">Amount (₦)</th>
              <th className="px-6 py-4 font-semibold">Daily Payout (₦)</th>
              <th className="px-6 py-4 font-semibold">Cycle</th>
              <th className="px-6 py-4 font-semibold">Total Payout (₦)</th>
            </tr>
          </thead>
          <tbody>
            {plans.map((p, i) => (
              <tr key={p.key} className={i % 2 === 0 ? "bg-white/[0.02]" : ""}>
                <td className="px-6 py-4 font-medium">{p.label}</td>
                <td className="px-6 py-4 text-muted-foreground">{formatNaira(p.amount)}</td>
                <td className="px-6 py-4 text-primary font-semibold">{formatNaira(p.daily)}</td>
                <td className="px-6 py-4 text-muted-foreground">{p.cycle} Days</td>
                <td className="px-6 py-4 font-semibold">{formatNaira(p.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden space-y-3">
        {plans.map((p) => (
          <div key={p.key} className="glass p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="font-display font-bold">{p.label}</span>
              <span className="text-xs px-2 py-1 rounded-md bg-primary/20 text-primary">
                {p.cycle} Days
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div>
                <p className="text-muted-foreground">Amount</p>
                <p className="font-semibold mt-1">{formatNaira(p.amount)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Daily</p>
                <p className="font-semibold mt-1 text-primary">{formatNaira(p.daily)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Total</p>
                <p className="font-semibold mt-1">{formatNaira(p.total)}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export function PlanTables() {
  return (
    <section id="plans" className="mx-auto max-w-7xl px-4 sm:px-6 py-16 space-y-14">
      <div>
        <div className="flex items-end justify-between flex-wrap gap-3 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-primary mb-2">
              <Sparkles size={14} /> Product Plans
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold">
              10% <span className="gradient-text">Daily Payout Rate</span>
            </h2>
          </div>
          <Link
            to="/auth"
            search={{ mode: "signup" }}
            className="text-sm text-primary hover:underline"
          >
            Start investing →
          </Link>
        </div>
        <PlanTable plans={PRODUCT_PLANS} header="Product Plans" />
      </div>

      <div>
        <div className="flex items-end justify-between flex-wrap gap-3 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-secondary mb-2">
              <Crown size={14} /> VIP Plans
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold">
              13% <span className="gradient-text">Daily Profit</span>
            </h2>
          </div>
        </div>
        <PlanTable plans={VIP_PLANS} header="VIP Plans" />
      </div>
    </section>
  );
}
