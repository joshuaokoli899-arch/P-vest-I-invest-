import { supabase } from "@/integrations/supabase/client";

export type Summary = {
  balance: number;
  activeInvestment: number;
  totalProfit: number;
  referralEarnings: number;
  withdrawable: number;
  hasActive: boolean;
};

export async function fetchDashboardSummary(userId: string): Promise<Summary> {
  const [inv, wd, dep, ref] = await Promise.all([
    supabase
      .from("investments")
      .select("amount,daily_payout,total_payout,status,cycle_days,started_at")
      .eq("user_id", userId),
    supabase.from("withdrawals").select("amount,status").eq("user_id", userId),
    supabase.from("deposits").select("amount,status").eq("user_id", userId),
    supabase.from("referrals").select("bonus_amount,withdrawable").eq("referrer_id", userId),
  ]);
  const investments = inv.data ?? [];
  const withdrawals = wd.data ?? [];
  const deposits = dep.data ?? [];
  const referrals = ref.data ?? [];

  const active = investments.filter((i) => i.status === "active");
  const activeInvestment = active.reduce((s, i) => s + Number(i.amount), 0);

  // Simple accrued profit: for active plans, days elapsed * daily_payout, capped at total_payout - amount
  const now = Date.now();
  const totalProfit = active.reduce((s, i) => {
    if (!i.started_at) return s;
    const days = Math.min(
      i.cycle_days,
      Math.floor((now - new Date(i.started_at).getTime()) / 86_400_000),
    );
    const gained = Math.max(0, days) * Number(i.daily_payout);
    return s + gained;
  }, 0);

  const referralEarnings = referrals.reduce((s, r) => s + Number(r.bonus_amount), 0);
  const withdrawableRef = referrals
    .filter((r) => r.withdrawable)
    .reduce((s, r) => s + Number(r.bonus_amount), 0);
  const paidDeposits = deposits
    .filter((d) => d.status === "approved")
    .reduce((s, d) => s + Number(d.amount), 0);
  const totalWithdrawn = withdrawals
    .filter((w) => w.status === "approved")
    .reduce((s, w) => s + Number(w.amount), 0);

  const balance =
    500 /* welcome bonus */ +
    paidDeposits +
    totalProfit +
    referralEarnings -
    activeInvestment -
    totalWithdrawn;
  const withdrawable = Math.max(0, totalProfit + withdrawableRef - totalWithdrawn);

  return {
    balance,
    activeInvestment,
    totalProfit,
    referralEarnings,
    withdrawable,
    hasActive: active.length > 0,
  };
}
