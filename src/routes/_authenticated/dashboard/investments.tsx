import { createFileRoute } from "@tanstack/react-router";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PRODUCT_PLANS, VIP_PLANS, formatNaira, type Plan } from "@/lib/plans";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Sparkles, Crown, Loader2 } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/_authenticated/dashboard/investments")({
  head: () => ({ meta: [{ title: "Investments — PrimeVest" }] }),
  component: InvestmentsPage,
});

function InvestmentsPage() {
  const { user } = Route.useRouteContext();
  const qc = useQueryClient();
  const list = useQuery({
    queryKey: ["investments", user.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("investments")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const invest = useMutation({
    mutationFn: async (plan: Plan) => {
      const { error } = await supabase.from("investments").insert({
        user_id: user.id,
        plan_key: plan.key,
        plan_label: plan.label,
        amount: plan.amount,
        daily_payout: plan.daily,
        cycle_days: plan.cycle,
        total_payout: plan.total,
        status: "pending",
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Plan submitted. Fund your wallet to activate.");
      qc.invalidateQueries({ queryKey: ["investments", user.id] });
      qc.invalidateQueries({ queryKey: ["summary", user.id] });
      qc.invalidateQueries({ queryKey: ["recent-investments", user.id] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <DashboardShell title="Investments">
      <PlanGrid
        title="Product Plans"
        subtitle="10% daily payout"
        icon={<Sparkles size={16} />}
        plans={PRODUCT_PLANS}
        invest={(p) => invest.mutate(p)}
        isLoading={invest.isPending}
      />
      <PlanGrid
        title="VIP Plans"
        subtitle="13% daily profit"
        icon={<Crown size={16} />}
        plans={VIP_PLANS}
        invest={(p) => invest.mutate(p)}
        isLoading={invest.isPending}
      />

      <div className="mt-8 glass p-6">
        <h2 className="font-display font-bold text-lg mb-4">Your investment history</h2>
        {list.isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        ) : list.data && list.data.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-muted-foreground text-xs uppercase tracking-widest">
                <tr>
                  <th className="py-2 pr-4">Plan</th>
                  <th className="py-2 pr-4">Amount</th>
                  <th className="py-2 pr-4">Daily</th>
                  <th className="py-2 pr-4">Cycle</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2">Date</th>
                </tr>
              </thead>
              <tbody>
                {list.data.map((i) => (
                  <tr key={i.id} className="border-t border-white/5">
                    <td className="py-3 pr-4 font-medium">{i.plan_label}</td>
                    <td className="py-3 pr-4">{formatNaira(Number(i.amount))}</td>
                    <td className="py-3 pr-4 text-primary">
                      {formatNaira(Number(i.daily_payout))}
                    </td>
                    <td className="py-3 pr-4">{i.cycle_days}d</td>
                    <td className="py-3 pr-4">
                      <StatusBadge status={i.status} />
                    </td>
                    <td className="py-3 text-muted-foreground">
                      {new Date(i.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-6">
            No investments yet — choose a plan above.
          </p>
        )}
      </div>
    </DashboardShell>
  );
}

function PlanGrid({
  title,
  subtitle,
  icon,
  plans,
  invest,
  isLoading,
}: {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  plans: Plan[];
  invest: (p: Plan) => void;
  isLoading: boolean;
}) {
  const [pending, setPending] = useState<string | null>(null);
  return (
    <section className="mb-8">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-primary">{icon}</span>
        <h2 className="font-display font-bold text-xl">{title}</h2>
        <span className="text-xs px-2 py-1 rounded-md bg-primary/20 text-primary">{subtitle}</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {plans.map((p) => (
          <div key={p.key} className="glass p-5 hover:-translate-y-1 transition-transform">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display font-bold">{p.label}</h3>
              <span className="text-xs text-muted-foreground">{p.cycle}d</span>
            </div>
            <p className="text-2xl font-bold gradient-text">{formatNaira(p.amount)}</p>
            <div className="mt-3 space-y-1 text-xs text-muted-foreground">
              <p>
                Daily: <span className="text-primary font-semibold">{formatNaira(p.daily)}</span>
              </p>
              <p>
                Total: <span className="text-foreground font-semibold">{formatNaira(p.total)}</span>
              </p>
            </div>
            <button
              onClick={() => {
                setPending(p.key);
                invest(p);
                setTimeout(() => setPending(null), 800);
              }}
              disabled={isLoading}
              className="mt-4 w-full inline-flex justify-center items-center gap-2 px-4 py-2.5 rounded-xl btn-primary-glow text-sm font-semibold disabled:opacity-60"
            >
              {pending === p.key ? <Loader2 className="animate-spin" size={14} /> : "Invest now"}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    active: "bg-emerald-500/15 text-emerald-400",
    pending: "bg-amber-500/15 text-amber-400",
    completed: "bg-primary/20 text-primary",
    cancelled: "bg-white/10 text-muted-foreground",
  };
  return (
    <span className={`px-2 py-1 rounded-md text-xs ${map[status] ?? map.pending}`}>{status}</span>
  );
}
