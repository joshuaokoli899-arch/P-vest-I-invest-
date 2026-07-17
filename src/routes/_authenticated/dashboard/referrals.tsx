import { createFileRoute } from "@tanstack/react-router";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { formatNaira } from "@/lib/plans";
import { Skeleton } from "@/components/ui/skeleton";
import { Copy, Users } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/dashboard/referrals")({
  head: () => ({ meta: [{ title: "Referrals — PrimeVest" }] }),
  component: ReferralsPage,
});

function ReferralsPage() {
  const { user } = Route.useRouteContext();
  const profile = useQuery({
    queryKey: ["profile", user.id],
    queryFn: async () =>
      (await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle()).data,
  });
  const list = useQuery({
    queryKey: ["referrals-list", user.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("referrals")
        .select("*")
        .eq("referrer_id", user.id)
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });
  const refLink =
    typeof window !== "undefined" && profile.data
      ? `${window.location.origin}/auth?mode=signup&ref=${profile.data.referral_code}`
      : "";
  const total = (list.data ?? []).reduce((s, r) => s + Number(r.bonus_amount), 0);

  return (
    <DashboardShell title="Referrals">
      <div className="grid gap-4 md:grid-cols-3">
        <div className="glass p-6">
          <p className="text-xs uppercase tracking-widest text-muted-foreground">Total earned</p>
          <p className="mt-2 text-2xl font-bold gradient-text">{formatNaira(total)}</p>
        </div>
        <div className="glass p-6">
          <p className="text-xs uppercase tracking-widest text-muted-foreground">Referrals</p>
          <p className="mt-2 text-2xl font-bold">{list.data?.length ?? 0}</p>
        </div>
        <div className="glass p-6">
          <p className="text-xs uppercase tracking-widest text-muted-foreground">Commission</p>
          <p className="mt-2 text-2xl font-bold gradient-text">10%</p>
        </div>
      </div>

      <div className="mt-4 glass p-6">
        <h2 className="font-display font-bold text-lg mb-3">Your referral link</h2>
        {profile.isLoading ? (
          <Skeleton className="h-11 w-full" />
        ) : (
          <div className="flex items-center gap-2">
            <input
              readOnly
              value={refLink}
              className="flex-1 rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-sm"
            />
            <button
              onClick={() => {
                navigator.clipboard.writeText(refLink);
                toast.success("Copied");
              }}
              className="p-2.5 rounded-xl btn-primary-glow"
            >
              <Copy size={16} />
            </button>
          </div>
        )}
        <p className="mt-3 text-xs text-muted-foreground">
          Referral code:{" "}
          <span className="font-mono text-primary">{profile.data?.referral_code ?? "—"}</span>
        </p>
      </div>

      <div className="mt-4 glass p-6">
        <h2 className="font-display font-bold text-lg mb-4 flex items-center gap-2">
          <Users size={18} /> Your referrals
        </h2>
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
                <th className="py-2 pr-4">User</th>
                <th className="py-2 pr-4">Bonus</th>
                <th className="py-2 pr-4">Withdrawable</th>
                <th className="py-2">Date</th>
              </tr>
            </thead>
            <tbody>
              {list.data.map((r) => (
                <tr key={r.id} className="border-t border-white/5">
                  <td className="py-3 pr-4 font-mono text-xs text-muted-foreground">
                    {r.referred_user_id.slice(0, 8)}…
                  </td>
                  <td className="py-3 pr-4 text-primary font-semibold">
                    {formatNaira(Number(r.bonus_amount))}
                  </td>
                  <td className="py-3 pr-4">
                    {r.withdrawable ? (
                      <span className="text-emerald-400 text-xs">Yes</span>
                    ) : (
                      <span className="text-muted-foreground text-xs">Locked</span>
                    )}
                  </td>
                  <td className="py-3 text-muted-foreground">
                    {new Date(r.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="text-center py-8 text-sm text-muted-foreground">
            No referrals yet. Share your link to start earning 10% bonuses.
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
