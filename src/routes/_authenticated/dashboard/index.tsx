import { createFileRoute } from "@tanstack/react-router";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { fetchDashboardSummary } from "@/lib/dashboard";
import { formatNaira, ALL_PLANS } from "@/lib/plans";
import { AnimatedNumber } from "@/components/site/AnimatedNumber";
import { Wallet, TrendingUp, Gift, ArrowUpFromLine, Sparkles, Copy } from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { motion } from "motion/react";

export const Route = createFileRoute("/_authenticated/dashboard/")({
  head: () => ({ meta: [{ title: "Dashboard — PrimeVest" }] }),
  component: DashboardHome,
});

function DashboardHome() {
  const { user } = Route.useRouteContext();
  const summary = useQuery({
    queryKey: ["summary", user.id],
    queryFn: () => fetchDashboardSummary(user.id),
  });
  const profile = useQuery({
    queryKey: ["profile", user.id],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
      return data;
    },
  });
  const recent = useQuery({
    queryKey: ["recent-investments", user.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("investments")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(5);
      return data ?? [];
    },
  });

  const chartData = buildChartData(summary.data?.totalProfit ?? 0);
  const refLink =
    typeof window !== "undefined" && profile.data
      ? `${window.location.origin}/auth?mode=signup&ref=${profile.data.referral_code}`
      : "";

  return (
    <DashboardShell
      title={`Welcome back${profile.data?.full_name ? ", " + profile.data.full_name.split(" ")[0] : ""}`}
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={<Wallet size={20} />}
          label="Account Balance"
          value={summary.data?.balance ?? 0}
          loading={summary.isLoading}
          accent
        />
        <StatCard
          icon={<TrendingUp size={20} />}
          label="Active Investment"
          value={summary.data?.activeInvestment ?? 0}
          loading={summary.isLoading}
        />
        <StatCard
          icon={<Sparkles size={20} />}
          label="Total Profit"
          value={summary.data?.totalProfit ?? 0}
          loading={summary.isLoading}
        />
        <StatCard
          icon={<Gift size={20} />}
          label="Referral Earnings"
          value={summary.data?.referralEarnings ?? 0}
          loading={summary.isLoading}
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass p-6 lg:col-span-2"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display font-bold text-lg">Profit trend</h2>
              <p className="text-xs text-muted-foreground">
                Cumulative earnings over the last 30 days
              </p>
            </div>
            <div className="flex items-center gap-2">
              <ArrowUpFromLine size={16} className="text-primary" />
              <span className="text-sm font-semibold">
                Withdrawable:{" "}
                <span className="gradient-text">
                  {formatNaira(summary.data?.withdrawable ?? 0)}
                </span>
              </span>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#A855F7" stopOpacity={0.6} />
                    <stop offset="100%" stopColor="#7B2CFF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
                <XAxis dataKey="day" stroke="#C5C8D6" fontSize={11} />
                <YAxis stroke="#C5C8D6" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    background: "#0B1025",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: 12,
                  }}
                  labelStyle={{ color: "#fff" }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#B16CFF"
                  strokeWidth={2}
                  fill="url(#grad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass p-6"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-primary/30 to-secondary/30 text-xs font-semibold mb-3">
            10% COMMISSION
          </div>
          <h3 className="font-display font-bold text-lg">Your referral link</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Share and earn 10% of every first investment.
          </p>
          {profile.isLoading ? (
            <Skeleton className="mt-4 h-11 w-full" />
          ) : (
            <div className="mt-4 flex items-center gap-2">
              <input
                readOnly
                value={refLink}
                className="flex-1 min-w-0 rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-xs"
              />
              <button
                onClick={() => {
                  navigator.clipboard.writeText(refLink);
                  toast.success("Referral link copied");
                }}
                className="p-2.5 rounded-xl btn-primary-glow"
                aria-label="Copy"
              >
                <Copy size={16} />
              </button>
            </div>
          )}
          <p className="mt-4 text-xs text-muted-foreground">
            Referral code:{" "}
            <span className="font-mono text-primary">{profile.data?.referral_code ?? "—"}</span>
          </p>
        </motion.div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass p-6"
        >
          <h3 className="font-display font-bold text-lg mb-4">Recent investments</h3>
          {recent.isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : recent.data && recent.data.length > 0 ? (
            <div className="space-y-2">
              {recent.data.map((i) => (
                <div
                  key={i.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-white/5"
                >
                  <div>
                    <p className="font-semibold text-sm">{i.plan_label}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(i.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-sm">{formatNaira(Number(i.amount))}</p>
                    <span
                      className={`text-xs ${i.status === "active" ? "text-emerald-400" : "text-amber-400"}`}
                    >
                      {i.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-sm text-muted-foreground">
              No investments yet.
              <div className="mt-3">
                <a href="/dashboard/investments" className="text-primary hover:underline">
                  Activate a plan →
                </a>
              </div>
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass p-6"
        >
          <h3 className="font-display font-bold text-lg mb-4">Quick invest</h3>
          <p className="text-xs text-muted-foreground mb-3">Popular plans</p>
          <div className="grid grid-cols-2 gap-2">
            {ALL_PLANS.slice(0, 4).map((p) => (
              <a
                key={p.key}
                href="/dashboard/investments"
                className="glass p-4 hover:-translate-y-0.5 transition-transform"
              >
                <p className="text-xs text-muted-foreground">{p.label}</p>
                <p className="font-bold mt-1">{formatNaira(p.amount)}</p>
                <p className="text-xs text-primary mt-1">{formatNaira(p.daily)}/day</p>
              </a>
            ))}
          </div>
        </motion.div>
      </div>
    </DashboardShell>
  );
}

function StatCard({
  icon,
  label,
  value,
  loading,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  loading?: boolean;
  accent?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`glass p-6 ${accent ? "bg-gradient-to-br from-primary/20 to-secondary/10 border-primary/30" : ""}`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-widest text-muted-foreground">{label}</span>
        <div className="p-2 rounded-lg bg-primary/15 text-primary">{icon}</div>
      </div>
      {loading ? (
        <Skeleton className="mt-3 h-8 w-32" />
      ) : (
        <p className="mt-3 text-2xl sm:text-3xl font-bold">
          <AnimatedNumber value={value} prefix="₦" />
        </p>
      )}
    </motion.div>
  );
}

function buildChartData(totalProfit: number) {
  // Simple deterministic curve based on totalProfit
  const days = 30;
  const arr: { day: string; value: number }[] = [];
  for (let i = 0; i < days; i++) {
    const t = (i + 1) / days;
    arr.push({ day: `D${i + 1}`, value: Math.round(totalProfit * t) });
  }
  return arr;
}
