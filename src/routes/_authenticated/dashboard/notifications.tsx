import { createFileRoute } from "@tanstack/react-router";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { Bell, Check } from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard/notifications")({
  head: () => ({ meta: [{ title: "Notifications — PrimeVest" }] }),
  component: NotificationsPage,
});

function NotificationsPage() {
  const { user } = Route.useRouteContext();
  const qc = useQueryClient();
  const list = useQuery({
    queryKey: ["notifications", user.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });
  const markAll = useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from("notifications")
        .update({ read: true })
        .eq("user_id", user.id)
        .eq("read", false);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications", user.id] }),
  });

  return (
    <DashboardShell title="Notifications">
      <div className="glass p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-bold text-lg flex items-center gap-2">
            <Bell size={18} /> All notifications
          </h2>
          <button
            onClick={() => markAll.mutate()}
            className="text-xs text-primary hover:underline inline-flex items-center gap-1"
          >
            <Check size={14} /> Mark all read
          </button>
        </div>
        {list.isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : list.data && list.data.length > 0 ? (
          <div className="space-y-2">
            {list.data.map((n) => (
              <div
                key={n.id}
                className={`p-4 rounded-xl border ${n.read ? "border-white/5 bg-white/[0.02]" : "border-primary/30 bg-primary/5"}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-semibold text-sm">{n.title}</p>
                    {n.body && <p className="text-sm text-muted-foreground mt-0.5">{n.body}</p>}
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0">
                    {new Date(n.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-8">No notifications.</p>
        )}
      </div>
    </DashboardShell>
  );
}
