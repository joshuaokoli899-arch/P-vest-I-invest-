import { createFileRoute } from "@tanstack/react-router";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { formatNaira } from "@/lib/plans";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { useState } from "react";
import { Clock } from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard/withdrawals")({
  head: () => ({ meta: [{ title: "Withdrawals — PrimeVest" }] }),
  component: WithdrawalsPage,
});

function WithdrawalsPage() {
  const { user } = Route.useRouteContext();
  const qc = useQueryClient();
  const [amount, setAmount] = useState(3000);
  const list = useQuery({
    queryKey: ["withdrawals", user.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("withdrawals")
        .select("*")
        .eq("user_id", user.id)
        .order("requested_at", { ascending: false });
      return data ?? [];
    },
  });
  const submit = useMutation({
    mutationFn: async () => {
      if (amount < 3000) throw new Error("Minimum withdrawal is ₦3,000");
      const { error } = await supabase
        .from("withdrawals")
        .insert({ user_id: user.id, amount, status: "pending" });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Withdrawal request submitted.");
      qc.invalidateQueries({ queryKey: ["withdrawals", user.id] });
    },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <DashboardShell title="Withdrawals">
      <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <div className="glass p-6">
          <h2 className="font-display font-bold text-lg mb-1">Request withdrawal</h2>
          <p className="inline-flex items-center gap-1 text-xs text-muted-foreground mb-4">
            <Clock size={12} /> Processed Fri & Sun · 9AM–5PM
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit.mutate();
            }}
            className="space-y-4"
          >
            <label className="block">
              <span className="block text-sm text-muted-foreground mb-1">Amount (₦)</span>
              <input
                type="number"
                min={3000}
                step={500}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 focus:border-primary outline-none"
              />
            </label>
            <button
              disabled={submit.isPending}
              className="w-full inline-flex justify-center items-center px-6 py-3 rounded-xl btn-primary-glow font-semibold disabled:opacity-60"
            >
              {submit.isPending ? "Submitting..." : "Request withdrawal"}
            </button>
          </form>
        </div>
        <div className="glass p-6">
          <h2 className="font-display font-bold text-lg mb-4">History</h2>
          {list.isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : list.data && list.data.length > 0 ? (
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase tracking-widest text-muted-foreground">
                <tr>
                  <th className="py-2 pr-4">Amount</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2">Date</th>
                </tr>
              </thead>
              <tbody>
                {list.data.map((w) => (
                  <tr key={w.id} className="border-t border-white/5">
                    <td className="py-3 pr-4 font-medium">{formatNaira(Number(w.amount))}</td>
                    <td className="py-3 pr-4">
                      <span className="px-2 py-1 rounded-md text-xs bg-amber-500/15 text-amber-400">
                        {w.status}
                      </span>
                    </td>
                    <td className="py-3 text-muted-foreground">
                      {new Date(w.requested_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-6">No withdrawals yet.</p>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
