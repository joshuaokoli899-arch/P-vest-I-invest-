import { createFileRoute } from "@tanstack/react-router";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { formatNaira } from "@/lib/plans";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { useState } from "react";
import { Landmark, CreditCard } from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard/deposits")({
  head: () => ({ meta: [{ title: "Deposits — PrimeVest" }] }),
  component: DepositsPage,
});

function DepositsPage() {
  const { user } = Route.useRouteContext();
  const qc = useQueryClient();
  const [amount, setAmount] = useState(3000);
  const [method, setMethod] = useState<"bank_transfer" | "card">("bank_transfer");

  const list = useQuery({
    queryKey: ["deposits", user.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("deposits")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const submit = useMutation({
    mutationFn: async () => {
      if (amount < 3000) throw new Error("Minimum deposit is ₦3,000");
      const { error } = await supabase
        .from("deposits")
        .insert({ user_id: user.id, amount, method, status: "pending" });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Deposit request submitted. Our team will confirm shortly.");
      qc.invalidateQueries({ queryKey: ["deposits", user.id] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <DashboardShell title="Deposits">
      <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <div className="glass p-6">
          <h2 className="font-display font-bold text-lg mb-4">New deposit</h2>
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
            <div>
              <p className="text-sm text-muted-foreground mb-2">Method</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setMethod("bank_transfer")}
                  className={`flex items-center gap-2 p-3 rounded-xl border ${method === "bank_transfer" ? "border-primary bg-primary/10" : "border-white/10"}`}
                >
                  <Landmark size={16} /> Bank Transfer
                </button>
                <button
                  type="button"
                  onClick={() => setMethod("card")}
                  className={`flex items-center gap-2 p-3 rounded-xl border ${method === "card" ? "border-primary bg-primary/10" : "border-white/10"}`}
                >
                  <CreditCard size={16} /> Card
                </button>
              </div>
            </div>
            <button
              disabled={submit.isPending}
              className="w-full inline-flex justify-center items-center px-6 py-3 rounded-xl btn-primary-glow font-semibold disabled:opacity-60"
            >
              {submit.isPending ? "Submitting..." : "Submit deposit"}
            </button>
            <p className="text-xs text-muted-foreground">
              Minimum deposit: ₦3,000. Funds are credited after confirmation.
            </p>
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
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs uppercase tracking-widest text-muted-foreground">
                  <tr>
                    <th className="py-2 pr-4">Amount</th>
                    <th className="py-2 pr-4">Method</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {list.data.map((d) => (
                    <tr key={d.id} className="border-t border-white/5">
                      <td className="py-3 pr-4 font-medium">{formatNaira(Number(d.amount))}</td>
                      <td className="py-3 pr-4 text-muted-foreground">
                        {d.method.replace("_", " ")}
                      </td>
                      <td className="py-3 pr-4">
                        <Status status={d.status} />
                      </td>
                      <td className="py-3 text-muted-foreground">
                        {new Date(d.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-6">No deposits yet.</p>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}

function Status({ status }: { status: string }) {
  const map: Record<string, string> = {
    approved: "bg-emerald-500/15 text-emerald-400",
    pending: "bg-amber-500/15 text-amber-400",
    rejected: "bg-destructive/15 text-destructive",
  };
  return (
    <span className={`px-2 py-1 rounded-md text-xs ${map[status] ?? map.pending}`}>{status}</span>
  );
}
