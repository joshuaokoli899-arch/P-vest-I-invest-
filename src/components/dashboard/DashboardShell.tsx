import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Wallet,
  TrendingUp,
  Users,
  ArrowDownToLine,
  ArrowUpFromLine,
  Bell,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";

const NAV = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/dashboard/investments", label: "Investments", icon: TrendingUp },
  { to: "/dashboard/deposits", label: "Deposits", icon: ArrowDownToLine },
  { to: "/dashboard/withdrawals", label: "Withdrawals", icon: ArrowUpFromLine },
  { to: "/dashboard/referrals", label: "Referrals", icon: Users },
  { to: "/dashboard/notifications", label: "Notifications", icon: Bell },
] as const;

export function DashboardShell({ children, title }: { children: ReactNode; title: string }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", search: { mode: "login" }, replace: true });
  }

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 h-screen z-40 w-64 shrink-0 glass-strong border-r border-white/5 flex flex-col transition-transform ${open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        <div className="p-6 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl btn-primary-glow font-display font-bold">
              P
            </div>
            <span className="font-display text-lg font-bold">
              Prime<span className="gradient-text">Vest</span>
            </span>
          </Link>
          <button className="lg:hidden" onClick={() => setOpen(false)}>
            <X size={20} />
          </button>
        </div>
        <nav className="flex-1 px-3 py-2 space-y-1">
          {NAV.map((n) => {
            const active = pathname === n.to;
            return (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${active ? "btn-primary-glow font-semibold" : "text-muted-foreground hover:text-foreground hover:bg-white/5"}`}
              >
                <n.icon size={18} /> {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-white/5">
          <button
            onClick={signOut}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-muted-foreground hover:text-destructive hover:bg-white/5"
          >
            <LogOut size={18} /> Sign out
          </button>
        </div>
      </aside>

      {open && (
        <div onClick={() => setOpen(false)} className="fixed inset-0 bg-black/50 z-30 lg:hidden" />
      )}

      <div className="flex-1 min-w-0">
        <header className="glass-strong border-b border-white/5 sticky top-0 z-20">
          <div className="flex items-center gap-3 px-4 sm:px-6 h-16">
            <button className="lg:hidden" onClick={() => setOpen(true)}>
              <Menu size={20} />
            </button>
            <h1 className="font-display text-lg font-bold truncate">{title}</h1>
            <div className="ml-auto flex items-center gap-2">
              <Link to="/dashboard/notifications" className="p-2 rounded-lg hover:bg-white/5">
                <Bell size={18} />
              </Link>
              <Link
                to="/dashboard/deposits"
                className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-xl btn-primary-glow text-sm font-semibold"
              >
                <Wallet size={16} /> Deposit
              </Link>
            </div>
          </div>
        </header>
        <div className="p-4 sm:p-6 lg:p-8">{children}</div>
      </div>
    </div>
  );
}
