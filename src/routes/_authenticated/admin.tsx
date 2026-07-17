/* eslint-disable @typescript-eslint/no-explicit-any */
import { createFileRoute, redirect, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import {
  listUsers,
  banUser,
  adjustBalance,
  listDeposits,
  approveDeposit,
  rejectDeposit,
  listWithdrawals,
  approveWithdrawal,
  rejectWithdrawal,
  adminStats,
  deleteUser,
  resetUserPassword,
  editDeposit,
  sendNotificationToAll,
  sendNotificationToSelected,
} from "@/lib/admin.functions";
import { listPlansAdmin, upsertPlan, deletePlan } from "@/lib/plans.functions";
import { listReferralsAdmin, getSettings, setSetting } from "@/lib/referrals.functions";
import { formatNaira } from "@/lib/plans";
import { toast } from "sonner";
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ChartTooltip,
  ResponsiveContainer,
} from "recharts";
import {
  ShieldAlert,
  Users,
  ArrowDownToLine,
  ArrowUpFromLine,
  TrendingUp,
  Settings,
  Bell,
  Search,
  CheckCircle2,
  XCircle,
  Loader2,
  Trash2,
  KeyRound,
  DollarSign,
  Plus,
  Edit,
  Eye,
  AlertTriangle,
  LogOut,
  Sliders,
  Landmark,
  Layers,
  Sparkles,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: async () => {
    const { data: userRes } = await supabase.auth.getUser();
    if (!userRes.user) throw redirect({ to: "/admin-login" });
    const { data: isAdmin } = await supabase.rpc("has_role", {
      _user_id: userRes.user.id,
      _role: "admin" as const,
    });
    if (!isAdmin) throw redirect({ to: "/admin-login" });
  },
  head: () => ({ meta: [{ title: "Admin Portal — PrimeVest" }] }),
  component: AdminPage,
});

type Tab =
  | "overview"
  | "users"
  | "deposits"
  | "withdrawals"
  | "plans"
  | "referrals"
  | "notifications"
  | "settings";

function AdminPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState<Tab>("overview");

  // Server functions
  const fetchStats = useServerFn(adminStats);
  const fetchUsers = useServerFn(listUsers);
  const fetchDeposits = useServerFn(listDeposits);
  const fetchWithdrawals = useServerFn(listWithdrawals);
  const fetchPlans = useServerFn(listPlansAdmin);
  const fetchReferrals = useServerFn(listReferralsAdmin);
  const fetchSettings = useServerFn(getSettings);

  const banUserFn = useServerFn(banUser);
  const adjustBalanceFn = useServerFn(adjustBalance);
  const deleteUserFn = useServerFn(deleteUser);
  const resetPasswordFn = useServerFn(resetUserPassword);

  const approveDepFn = useServerFn(approveDeposit);
  const rejectDepFn = useServerFn(rejectDeposit);
  const editDepFn = useServerFn(editDeposit);

  const approveWdFn = useServerFn(approveWithdrawal);
  const rejectWdFn = useServerFn(rejectWithdrawal);

  const upsertPlanFn = useServerFn(upsertPlan);
  const deletePlanFn = useServerFn(deletePlan);

  const setSettingFn = useServerFn(setSetting);

  const notifyAllFn = useServerFn(sendNotificationToAll);
  const notifySelectedFn = useServerFn(sendNotificationToSelected);

  // Queries
  const statsQuery = useQuery({ queryKey: ["admin", "stats"], queryFn: () => fetchStats() });
  const usersQuery = useQuery({ queryKey: ["admin", "users"], queryFn: () => fetchUsers() });
  const depositsQuery = useQuery({
    queryKey: ["admin", "deposits"],
    queryFn: () => fetchDeposits({}),
  });
  const withdrawalsQuery = useQuery({
    queryKey: ["admin", "withdrawals"],
    queryFn: () => fetchWithdrawals({}),
  });
  const plansQuery = useQuery({ queryKey: ["admin", "plans"], queryFn: () => fetchPlans() });
  const referralsQuery = useQuery({
    queryKey: ["admin", "referrals"],
    queryFn: () => fetchReferrals(),
  });
  const settingsQuery = useQuery({
    queryKey: ["admin", "settings"],
    queryFn: () => fetchSettings(),
  });

  // Search & Filter States
  const [userSearch, setUserSearch] = useState("");
  const [depSearch, setDepSearch] = useState("");
  const [wdSearch, setWdSearch] = useState("");
  const [depStatusFilter, setDepStatusFilter] = useState("all");
  const [wdStatusFilter, setWdStatusFilter] = useState("all");

  // Interaction Modals States
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [isBalanceModalOpen, setIsBalanceModalOpen] = useState(false);
  const [balanceDelta, setBalanceDelta] = useState("");
  const [balanceReason, setBalanceReason] = useState("");

  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [newPassword, setNewPassword] = useState("");

  const [selectedDeposit, setSelectedDeposit] = useState<any>(null);
  const [isEditDepModalOpen, setIsEditDepModalOpen] = useState(false);
  const [editDepAmount, setEditDepAmount] = useState("");
  const [isRejectDepModalOpen, setIsRejectDepModalOpen] = useState(false);
  const [rejectDepReason, setRejectDepReason] = useState("");

  const [selectedWithdrawal, setSelectedWithdrawal] = useState<any>(null);
  const [isRejectWdModalOpen, setIsRejectWdModalOpen] = useState(false);
  const [rejectWdReason, setRejectWdReason] = useState("");

  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [planForm, setPlanForm] = useState({
    id: "",
    key: "",
    label: "",
    tier: "product",
    amount: "",
    daily_payout: "",
    cycle_days: "",
    active: true,
    sort_order: "0",
  });

  const [notifyTitle, setNotifyTitle] = useState("");
  const [notifyBody, setNotifyBody] = useState("");
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [isNotifySelectedModalOpen, setIsNotifySelectedModalOpen] = useState(false);

  // Sign out function
  async function handleSignOut() {
    await supabase.auth.signOut();
    navigate({ to: "/admin-login", replace: true });
  }

  // Settings management
  const getSettingValue = (key: string, defaultValue: any) => {
    const s = settingsQuery.data?.settings?.find((x) => x.key === key);
    return s ? (s.value as any) : defaultValue;
  };

  const updateSettingMutation = useMutation({
    mutationFn: async (vars: { key: string; value: any }) => {
      await setSettingFn({ data: vars });
    },
    onSuccess: () => {
      toast.success("Setting updated successfully");
      settingsQuery.refetch();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  // Bulk statistics calculations
  const totalBalance = usersQuery.data?.users.reduce((s, u) => s + Number(u.balance), 0) ?? 0;
  const approvedWdsSum =
    withdrawalsQuery.data?.withdrawals
      .filter((w) => w.status === "approved")
      .reduce((s, w) => s + Number(w.amount), 0) ?? 0;
  const rejectedWdsSum =
    withdrawalsQuery.data?.withdrawals
      .filter((w) => w.status === "rejected")
      .reduce((s, w) => s + Number(w.amount), 0) ?? 0;
  const referralEarningsSum =
    referralsQuery.data?.referrals.reduce((s, r) => s + Number(r.bonus_amount), 0) ?? 0;

  // Filtered lists
  const filteredUsers = (usersQuery.data?.users ?? []).filter((u) => {
    const match =
      u.full_name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.phone.includes(userSearch);
    return match;
  });

  const filteredDeposits = (depositsQuery.data?.deposits ?? []).filter((d) => {
    const matchStatus = depStatusFilter === "all" || d.status === depStatusFilter;
    const matchUser =
      d.user_name.toLowerCase().includes(depSearch.toLowerCase()) ||
      d.user_email.toLowerCase().includes(depSearch.toLowerCase());
    return matchStatus && matchUser;
  });

  const filteredWithdrawals = (withdrawalsQuery.data?.withdrawals ?? []).filter((w) => {
    const matchStatus = wdStatusFilter === "all" || w.status === wdStatusFilter;
    const matchUser =
      w.user_name.toLowerCase().includes(wdSearch.toLowerCase()) ||
      w.user_email.toLowerCase().includes(wdSearch.toLowerCase());
    return matchStatus && matchUser;
  });

  return (
    <div className="min-h-screen bg-[#050816] text-white flex flex-col lg:flex-row">
      {/* Sidebar navigation */}
      <aside className="w-full lg:w-64 glass-strong border-b lg:border-b-0 lg:border-r border-white/5 flex flex-col shrink-0">
        <div className="p-6 flex items-center justify-between border-b border-white/5">
          <Link to="/" className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl btn-primary-glow font-display font-bold">
              P
            </div>
            <span className="font-display text-lg font-bold">
              Prime<span className="gradient-text">Vest</span>{" "}
              <span className="text-[10px] bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded ml-1 font-sans">
                ADMIN
              </span>
            </span>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {[
            { id: "overview", label: "Dashboard", icon: Sliders },
            { id: "users", label: "User Accounts", icon: Users },
            { id: "deposits", label: "Deposits Manager", icon: ArrowDownToLine },
            { id: "withdrawals", label: "Withdrawals Manager", icon: ArrowUpFromLine },
            { id: "plans", label: "Plan Configurator", icon: Layers },
            { id: "referrals", label: "Referral Systems", icon: TrendingUp },
            { id: "notifications", label: "Notifications & Announcement", icon: Bell },
            { id: "settings", label: "Website Settings", icon: Settings },
          ].map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as Tab)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all text-left ${active ? "btn-primary-glow font-semibold shadow-glow" : "text-muted-foreground hover:text-foreground hover:bg-white/5"}`}
              >
                <t.icon size={18} /> {t.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/5">
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-400 hover:bg-red-500/10 transition-colors text-left"
          >
            <LogOut size={18} /> Exit Portal
          </button>
        </div>
      </aside>

      {/* Main dashboard view */}
      <main className="flex-1 min-w-0 p-6 lg:p-10 space-y-8 overflow-y-auto max-h-screen">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
          <div>
            <h1 className="text-3xl font-bold font-display uppercase tracking-tight">
              {activeTab.replace("-", " ")}
            </h1>
            <p className="text-sm text-muted-foreground">
              Configure, audit, and scale the PrimeVest engine.
            </p>
          </div>
          <div className="text-xs text-muted-foreground bg-white/5 px-4 py-2 rounded-xl border border-white/5 font-mono">
            Time: {new Date().toLocaleString()}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
          >
            {/* TAB: OVERVIEW */}
            {activeTab === "overview" && (
              <div className="space-y-8">
                {/* Statistics Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <StatCard
                    title="Total Investors"
                    value={statsQuery.data?.totalUsers ?? 0}
                    desc="Registered on portal"
                    icon={Users}
                    color="from-purple-500 to-indigo-500"
                  />
                  <StatCard
                    title="Active Investments"
                    value={statsQuery.data?.activeInvestments ?? 0}
                    desc={`AUM: ${formatNaira(statsQuery.data?.totalAum ?? 0)}`}
                    icon={TrendingUp}
                    color="from-pink-500 to-rose-500"
                  />
                  <StatCard
                    title="Deposits Approved"
                    value={formatNaira(statsQuery.data?.totalDeposited ?? 0)}
                    desc={`Pending requests: ${statsQuery.data?.pendingDeps ?? 0}`}
                    icon={ArrowDownToLine}
                    color="from-emerald-500 to-teal-500"
                  />
                  <StatCard
                    title="Withdrawals Paid"
                    value={formatNaira(statsQuery.data?.totalPaidOut ?? 0)}
                    desc={`Pending payouts: ${statsQuery.data?.pendingWds ?? 0}`}
                    icon={ArrowUpFromLine}
                    color="from-amber-500 to-orange-500"
                  />
                </div>

                {/* Additional Statistics Metrics */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="glass p-5 flex flex-col justify-between">
                    <p className="text-xs text-muted-foreground font-semibold uppercase">
                      Total Wallet Balance
                    </p>
                    <p className="text-2xl font-bold font-display mt-2">
                      {formatNaira(totalBalance)}
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-1">
                      Total liability to users
                    </p>
                  </div>
                  <div className="glass p-5 flex flex-col justify-between">
                    <p className="text-xs text-muted-foreground font-semibold uppercase">
                      Referral Payouts
                    </p>
                    <p className="text-2xl font-bold font-display mt-2">
                      {formatNaira(referralEarningsSum)}
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-1">
                      Commissions earned by referrers
                    </p>
                  </div>
                  <div className="glass p-5 flex flex-col justify-between">
                    <p className="text-xs text-muted-foreground font-semibold uppercase">
                      Approved Payouts
                    </p>
                    <p className="text-2xl font-bold font-display mt-2">
                      {formatNaira(approvedWdsSum)}
                    </p>
                    <p className="text-[10px] text-green-400 mt-1">Processed successfully</p>
                  </div>
                  <div className="glass p-5 flex flex-col justify-between">
                    <p className="text-xs text-muted-foreground font-semibold uppercase">
                      Rejected Payouts
                    </p>
                    <p className="text-2xl font-bold font-display mt-2">
                      {formatNaira(rejectedWdsSum)}
                    </p>
                    <p className="text-[10px] text-red-400 mt-1">Declined or flagged</p>
                  </div>
                </div>

                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="glass p-6">
                    <h3 className="font-display font-bold text-lg mb-4">
                      Registration Growth (30 days)
                    </h3>
                    <div className="h-64">
                      {statsQuery.data?.signups && (
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={statsQuery.data.signups}>
                            <defs>
                              <linearGradient id="colorSignups" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#7B2CFF" stopOpacity={0.4} />
                                <stop offset="95%" stopColor="#7B2CFF" stopOpacity={0} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="day" stroke="rgba(255,255,255,0.4)" fontSize={11} />
                            <YAxis stroke="rgba(255,255,255,0.4)" fontSize={11} />
                            <ChartTooltip
                              contentStyle={{
                                backgroundColor: "rgba(11,16,37,0.9)",
                                border: "1px solid rgba(255,255,255,0.1)",
                              }}
                            />
                            <Area
                              type="monotone"
                              dataKey="value"
                              stroke="#7B2CFF"
                              strokeWidth={2}
                              fillOpacity={1}
                              fill="url(#colorSignups)"
                              name="Registrations"
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      )}
                    </div>
                  </div>

                  <div className="glass p-6">
                    <h3 className="font-display font-bold text-lg mb-4">
                      Financial Flow (30 days)
                    </h3>
                    <div className="h-64">
                      {statsQuery.data?.depositsChart && (
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={statsQuery.data.depositsChart}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="day" stroke="rgba(255,255,255,0.4)" fontSize={11} />
                            <YAxis stroke="rgba(255,255,255,0.4)" fontSize={11} />
                            <ChartTooltip
                              contentStyle={{
                                backgroundColor: "rgba(11,16,37,0.9)",
                                border: "1px solid rgba(255,255,255,0.1)",
                              }}
                            />
                            <Bar
                              dataKey="value"
                              fill="#10B981"
                              name="Approved Deposits"
                              radius={[4, 4, 0, 0]}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      )}
                    </div>
                  </div>
                </div>

                {/* Recent Registrations & Pending Transactions lists */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Recent Registrations */}
                  <div className="glass p-6 overflow-hidden">
                    <h3 className="font-display font-bold text-lg mb-4">Recent Registrations</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="bg-white/5 text-left text-xs uppercase text-muted-foreground">
                          <tr>
                            <th className="px-3 py-2.5">Investor</th>
                            <th className="px-3 py-2.5">Phone</th>
                            <th className="px-3 py-2.5 text-right">Joined</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {(usersQuery.data?.users ?? []).slice(0, 5).map((u) => (
                            <tr key={u.id} className="hover:bg-white/5 transition-colors">
                              <td className="px-3 py-3">
                                <div className="font-medium">{u.full_name || "Guest"}</div>
                                <div className="text-xs text-muted-foreground">{u.email}</div>
                              </td>
                              <td className="px-3 py-3 text-muted-foreground">{u.phone || "—"}</td>
                              <td className="px-3 py-3 text-right text-xs text-muted-foreground">
                                {new Date(u.created_at).toLocaleDateString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Pending Transactions */}
                  <div className="glass p-6 overflow-hidden">
                    <h3 className="font-display font-bold text-lg mb-4">Pending Confirmations</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="bg-white/5 text-left text-xs uppercase text-muted-foreground">
                          <tr>
                            <th className="px-3 py-2.5">User</th>
                            <th className="px-3 py-2.5">Type</th>
                            <th className="px-3 py-2.5 text-right">Value</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {filteredDeposits
                            .filter((d) => d.status === "pending")
                            .slice(0, 3)
                            .map((d) => (
                              <tr key={d.id} className="hover:bg-white/5">
                                <td className="px-3 py-3">
                                  <div className="font-medium">{d.user_name}</div>
                                  <div className="text-xs text-muted-foreground">
                                    {d.user_email}
                                  </div>
                                </td>
                                <td className="px-3 py-3 text-xs">
                                  <span className="bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/10">
                                    DEPOSIT
                                  </span>
                                </td>
                                <td className="px-3 py-3 text-right font-semibold text-emerald-400">
                                  {formatNaira(Number(d.amount))}
                                </td>
                              </tr>
                            ))}
                          {filteredWithdrawals
                            .filter((w) => w.status === "pending")
                            .slice(0, 3)
                            .map((w) => (
                              <tr key={w.id} className="hover:bg-white/5">
                                <td className="px-3 py-3">
                                  <div className="font-medium">{w.user_name}</div>
                                  <div className="text-xs text-muted-foreground">
                                    {w.user_email}
                                  </div>
                                </td>
                                <td className="px-3 py-3 text-xs">
                                  <span className="bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded border border-amber-500/10">
                                    WITHDRAWAL
                                  </span>
                                </td>
                                <td className="px-3 py-3 text-right font-semibold text-amber-400">
                                  {formatNaira(Number(w.amount))}
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: USER MANAGEMENT */}
            {activeTab === "users" && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
                  <div className="relative w-full sm:w-80">
                    <Search
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                      size={16}
                    />
                    <input
                      type="text"
                      placeholder="Search name, email, or phone..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      className="w-full rounded-xl bg-white/5 border border-white/10 pl-10 pr-4 py-2 text-sm focus:border-primary outline-none"
                    />
                  </div>
                </div>

                <div className="glass rounded-2xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-white/5 text-left text-xs uppercase text-muted-foreground">
                        <tr>
                          <th className="px-4 py-3">Investor</th>
                          <th className="px-4 py-3">Email Status</th>
                          <th className="px-4 py-3">Balance</th>
                          <th className="px-4 py-3">Banned</th>
                          <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {filteredUsers.map((u) => {
                          const isBanned = !!u.banned_until;
                          return (
                            <tr key={u.id} className="hover:bg-white/5 transition-colors">
                              <td className="px-4 py-3">
                                <div className="font-semibold text-foreground">
                                  {u.full_name || "—"}
                                </div>
                                <div className="text-xs text-muted-foreground">{u.email}</div>
                                <div className="text-[10px] text-muted-foreground mt-0.5">
                                  {u.phone || "No phone"}
                                </div>
                              </td>
                              <td className="px-4 py-3 text-xs">
                                {u.email_confirmed_at ? (
                                  <span className="text-green-400 bg-green-400/10 px-2 py-0.5 rounded border border-green-400/10">
                                    CONFIRMED
                                  </span>
                                ) : (
                                  <span className="text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/10">
                                    UNCONFIRMED
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3 font-semibold text-primary">
                                {formatNaira(u.balance)}
                              </td>
                              <td className="px-4 py-3 text-xs">
                                {isBanned ? (
                                  <span className="text-red-400 bg-red-400/10 px-2 py-0.5 rounded border border-red-400/10">
                                    SUSPENDED
                                  </span>
                                ) : (
                                  <span className="text-green-400 bg-green-400/10 px-2 py-0.5 rounded border border-green-400/10">
                                    ACTIVE
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3 text-right space-x-1 whitespace-nowrap">
                                <button
                                  onClick={() => {
                                    setSelectedUser(u);
                                    setIsBalanceModalOpen(true);
                                  }}
                                  className="p-1.5 rounded-lg border border-white/5 hover:bg-white/5 text-primary-foreground text-xs"
                                  title="Adjust Balance"
                                >
                                  <DollarSign size={14} />
                                </button>
                                <button
                                  onClick={async () => {
                                    try {
                                      await banUserFn({ data: { userId: u.id, ban: !isBanned } });
                                      toast.success(
                                        isBanned ? "Account reactivated" : "Account suspended",
                                      );
                                      usersQuery.refetch();
                                    } catch (err: any) {
                                      toast.error(err.message);
                                    }
                                  }}
                                  className={`p-1.5 rounded-lg border border-white/5 hover:bg-white/5 text-xs ${isBanned ? "text-emerald-400" : "text-amber-400"}`}
                                  title={isBanned ? "Reactivate" : "Suspend"}
                                >
                                  <AlertTriangle size={14} />
                                </button>
                                <button
                                  onClick={() => {
                                    setSelectedUser(u);
                                    setIsPasswordModalOpen(true);
                                  }}
                                  className="p-1.5 rounded-lg border border-white/5 hover:bg-white/5 text-slate-400 text-xs"
                                  title="Reset Password"
                                >
                                  <KeyRound size={14} />
                                </button>
                                <button
                                  onClick={async () => {
                                    if (confirm("Permanently delete this user account?")) {
                                      try {
                                        await deleteUserFn({ data: { userId: u.id } });
                                        toast.success("User deleted successfully");
                                        usersQuery.refetch();
                                      } catch (err: any) {
                                        toast.error(err.message);
                                      }
                                    }
                                  }}
                                  className="p-1.5 rounded-lg border border-white/5 hover:bg-red-500/10 text-red-400 text-xs"
                                  title="Delete User"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: DEPOSITS MANAGEMENT */}
            {activeTab === "deposits" && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
                  <div className="relative w-full sm:w-80">
                    <Search
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                      size={16}
                    />
                    <input
                      type="text"
                      placeholder="Search investor..."
                      value={depSearch}
                      onChange={(e) => setDepSearch(e.target.value)}
                      className="w-full rounded-xl bg-white/5 border border-white/10 pl-10 pr-4 py-2 text-sm focus:border-primary outline-none"
                    />
                  </div>

                  <div className="flex gap-2">
                    {["all", "pending", "approved", "rejected"].map((st) => (
                      <button
                        key={st}
                        onClick={() => setDepStatusFilter(st)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase ${depStatusFilter === st ? "btn-primary-glow" : "bg-white/5 hover:bg-white/10"}`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="glass rounded-2xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-white/5 text-left text-xs uppercase text-muted-foreground">
                        <tr>
                          <th className="px-4 py-3">Investor</th>
                          <th className="px-4 py-3">Amount</th>
                          <th className="px-4 py-3">Method</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3">Created</th>
                          <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {filteredDeposits.map((d) => (
                          <tr key={d.id} className="hover:bg-white/5 transition-colors">
                            <td className="px-4 py-3">
                              <div className="font-semibold">{d.user_name}</div>
                              <div className="text-xs text-muted-foreground">{d.user_email}</div>
                            </td>
                            <td className="px-4 py-3 font-semibold text-emerald-400">
                              {formatNaira(Number(d.amount))}
                            </td>
                            <td className="px-4 py-3 text-xs uppercase">
                              {d.method.replace("_", " ")}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`text-[10px] px-2 py-0.5 rounded border font-semibold uppercase ${d.status === "approved" ? "text-green-400 bg-green-400/10 border-green-400/10" : d.status === "rejected" ? "text-red-400 bg-red-400/10 border-red-400/10" : "text-amber-400 bg-amber-400/10 border-amber-400/10"}`}
                              >
                                {d.status}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-xs text-muted-foreground">
                              {new Date(d.created_at).toLocaleDateString()}
                            </td>
                            <td className="px-4 py-3 text-right space-x-1 whitespace-nowrap">
                              <button
                                onClick={() => {
                                  setSelectedDeposit(d);
                                  setSelectedUser(
                                    usersQuery.data?.users.find((u) => u.id === d.user_id),
                                  );
                                }}
                                className="p-1.5 rounded-lg border border-white/5 hover:bg-white/5 text-blue-400 text-xs"
                                title="View Proof Receipt"
                              >
                                <Eye size={14} />
                              </button>
                              {d.status === "pending" && (
                                <>
                                  <button
                                    onClick={() => {
                                      setSelectedDeposit(d);
                                      setEditDepAmount(d.amount.toString());
                                      setIsEditDepModalOpen(true);
                                    }}
                                    className="p-1.5 rounded-lg border border-white/5 hover:bg-white/5 text-primary text-xs"
                                    title="Edit Deposit Value"
                                  >
                                    <Edit size={14} />
                                  </button>
                                  <button
                                    onClick={async () => {
                                      if (
                                        confirm(
                                          `Approve deposit of ${formatNaira(Number(d.amount))}?`,
                                        )
                                      ) {
                                        try {
                                          await approveDepFn({ data: { id: d.id } });
                                          toast.success("Deposit approved and credited");
                                          depositsQuery.refetch();
                                          qc.invalidateQueries({ queryKey: ["admin", "stats"] });
                                          usersQuery.refetch();
                                        } catch (err: any) {
                                          toast.error(err.message);
                                        }
                                      }
                                    }}
                                    className="p-1.5 rounded-lg border border-white/5 hover:bg-green-500/15 text-green-400 text-xs"
                                    title="Approve"
                                  >
                                    <CheckCircle2 size={14} />
                                  </button>
                                  <button
                                    onClick={() => {
                                      setSelectedDeposit(d);
                                      setIsRejectDepModalOpen(true);
                                    }}
                                    className="p-1.5 rounded-lg border border-white/5 hover:bg-red-500/15 text-red-400 text-xs"
                                    title="Reject"
                                  >
                                    <XCircle size={14} />
                                  </button>
                                </>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: WITHDRAWALS MANAGEMENT */}
            {activeTab === "withdrawals" && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
                  <div className="relative w-full sm:w-80">
                    <Search
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                      size={16}
                    />
                    <input
                      type="text"
                      placeholder="Search investor..."
                      value={wdSearch}
                      onChange={(e) => setWdSearch(e.target.value)}
                      className="w-full rounded-xl bg-white/5 border border-white/10 pl-10 pr-4 py-2 text-sm focus:border-primary outline-none"
                    />
                  </div>

                  <div className="flex gap-2">
                    {["all", "pending", "approved", "rejected"].map((st) => (
                      <button
                        key={st}
                        onClick={() => setWdStatusFilter(st)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase ${wdStatusFilter === st ? "btn-primary-glow" : "bg-white/5 hover:bg-white/10"}`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="glass rounded-2xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-white/5 text-left text-xs uppercase text-muted-foreground">
                        <tr>
                          <th className="px-4 py-3">Investor</th>
                          <th className="px-4 py-3">Requested Amount</th>
                          <th className="px-4 py-3">User Balance</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3">Requested At</th>
                          <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {filteredWithdrawals.map((w) => (
                          <tr key={w.id} className="hover:bg-white/5 transition-colors">
                            <td className="px-4 py-3">
                              <div className="font-semibold">{w.user_name}</div>
                              <div className="text-xs text-muted-foreground">{w.user_email}</div>
                            </td>
                            <td className="px-4 py-3 font-semibold text-amber-500">
                              {formatNaira(Number(w.amount))}
                            </td>
                            <td className="px-4 py-3 text-xs text-muted-foreground">
                              {formatNaira(w.user_balance)}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`text-[10px] px-2 py-0.5 rounded border font-semibold uppercase ${w.status === "approved" ? "text-green-400 bg-green-400/10 border-green-400/10" : w.status === "rejected" ? "text-red-400 bg-red-400/10 border-red-400/10" : "text-amber-400 bg-amber-400/10 border-amber-400/10"}`}
                              >
                                {w.status}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-xs text-muted-foreground">
                              {new Date(w.requested_at).toLocaleDateString()}
                            </td>
                            <td className="px-4 py-3 text-right space-x-1 whitespace-nowrap">
                              {w.status === "pending" && (
                                <>
                                  <button
                                    onClick={async () => {
                                      if (
                                        confirm(
                                          `Approve payout of ${formatNaira(Number(w.amount))} to ${w.user_name}?`,
                                        )
                                      ) {
                                        try {
                                          await approveWdFn({ data: { id: w.id } });
                                          toast.success("Withdrawal approved and processed");
                                          withdrawalsQuery.refetch();
                                          qc.invalidateQueries({ queryKey: ["admin", "stats"] });
                                          usersQuery.refetch();
                                        } catch (err: any) {
                                          toast.error(err.message);
                                        }
                                      }
                                    }}
                                    className="p-1.5 rounded-lg border border-white/5 hover:bg-green-500/15 text-green-400 text-xs"
                                    title="Approve Payout"
                                  >
                                    <CheckCircle2 size={14} />
                                  </button>
                                  <button
                                    onClick={() => {
                                      setSelectedWithdrawal(w);
                                      setIsRejectWdModalOpen(true);
                                    }}
                                    className="p-1.5 rounded-lg border border-white/5 hover:bg-red-500/15 text-red-400 text-xs"
                                    title="Reject Payout"
                                  >
                                    <XCircle size={14} />
                                  </button>
                                </>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: PLANS CONFIGURATOR */}
            {activeTab === "plans" && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="font-display font-bold text-lg">Active Investment Tiers</h3>
                  <button
                    onClick={() => {
                      setPlanForm({
                        id: "",
                        key: "",
                        label: "",
                        tier: "product",
                        amount: "",
                        daily_payout: "",
                        cycle_days: "",
                        active: true,
                        sort_order: "1",
                      });
                      setSelectedPlan(null);
                      setIsPlanModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl btn-primary-glow font-semibold text-xs"
                  >
                    <Plus size={14} /> Create Plan
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {(plansQuery.data?.plans ?? []).map((p) => (
                    <div
                      key={p.id}
                      className="glass p-5 border border-white/5 relative flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex justify-between items-start">
                          <div>
                            <span
                              className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase ${p.tier === "vip" ? "text-purple-400 bg-purple-400/10 border border-purple-400/10" : "text-blue-400 bg-blue-400/10 border border-blue-400/10"}`}
                            >
                              {p.tier} Plan
                            </span>
                            <h4 className="text-lg font-bold font-display mt-2">{p.label}</h4>
                          </div>
                          <span
                            className={`w-2.5 h-2.5 rounded-full ${p.active ? "bg-green-400" : "bg-red-400"}`}
                            title={p.active ? "Active" : "Inactive"}
                          />
                        </div>

                        <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                          <div className="flex justify-between">
                            <span>Principal Investment:</span>
                            <span className="font-semibold text-foreground">
                              {formatNaira(Number(p.amount))}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Daily Earnings (ROI):</span>
                            <span className="font-semibold text-emerald-400">
                              +{formatNaira(Number(p.daily_payout))} / day
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Cycle Duration:</span>
                            <span className="font-semibold text-foreground">
                              {p.cycle_days} Days
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Maturity Return:</span>
                            <span className="font-semibold text-primary">
                              {formatNaira(Number(p.total_payout))}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-6 flex justify-end gap-2 border-t border-white/5 pt-4">
                        <button
                          onClick={() => {
                            setPlanForm({
                              id: p.id,
                              key: p.key,
                              label: p.label,
                              tier: p.tier,
                              amount: p.amount.toString(),
                              daily_payout: p.daily_payout.toString(),
                              cycle_days: p.cycle_days.toString(),
                              active: p.active,
                              sort_order: p.sort_order.toString(),
                            });
                            setSelectedPlan(p);
                            setIsPlanModalOpen(true);
                          }}
                          className="p-1.5 rounded-lg border border-white/5 hover:bg-white/5 text-xs text-muted-foreground hover:text-foreground"
                        >
                          <Edit size={14} /> Edit
                        </button>
                        <button
                          onClick={async () => {
                            if (confirm(`Permanently delete plan: ${p.label}?`)) {
                              try {
                                await deletePlanFn({ data: { id: p.id } });
                                toast.success("Plan deleted successfully");
                                plansQuery.refetch();
                              } catch (err: any) {
                                toast.error(err.message);
                              }
                            }
                          }}
                          className="p-1.5 rounded-lg border border-white/5 hover:bg-red-500/10 text-xs text-red-400"
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: REFERRAL MANAGEMENT */}
            {activeTab === "referrals" && (
              <div className="space-y-6">
                <div className="glass p-6 max-w-xl">
                  <h3 className="font-display font-bold text-lg mb-2">
                    Referral System Commission
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Set the global referral bonus payout percentage. Commission is calculated based
                    on active plan values and automatically paid out.
                  </p>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={getSettingValue("referral_commission_percent", 10)}
                      onChange={(e) =>
                        updateSettingMutation.mutate({
                          key: "referral_commission_percent",
                          value: Number(e.target.value),
                        })
                      }
                      className="w-24 rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm focus:border-primary outline-none"
                    />
                    <span className="text-sm font-semibold text-muted-foreground">
                      % Commission Tier
                    </span>
                  </div>
                </div>

                <div className="glass rounded-2xl overflow-hidden">
                  <div className="p-4 border-b border-white/5">
                    <h3 className="font-display font-bold text-lg">
                      Active Affiliate Associations
                    </h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-white/5 text-left text-xs uppercase text-muted-foreground">
                        <tr>
                          <th className="px-4 py-3">Referrer User</th>
                          <th className="px-4 py-3">Referred Downline</th>
                          <th className="px-4 py-3">Bonus Payout</th>
                          <th className="px-4 py-3">Withdrawable</th>
                          <th className="px-4 py-3">Established Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {(referralsQuery.data?.referrals ?? []).map((r) => (
                          <tr key={r.id} className="hover:bg-white/5 transition-colors">
                            <td className="px-4 py-3 font-semibold text-primary">
                              {r.referrer_name}
                            </td>
                            <td className="px-4 py-3 text-muted-foreground">{r.referred_name}</td>
                            <td className="px-4 py-3 font-semibold text-emerald-400">
                              {formatNaira(Number(r.bonus_amount))}
                            </td>
                            <td className="px-4 py-3 text-xs">
                              {r.withdrawable ? (
                                <span className="text-green-400 bg-green-400/10 px-2 py-0.5 rounded border border-green-400/10">
                                  ELIGIBLE
                                </span>
                              ) : (
                                <span className="text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/10">
                                  ON CYCLE HOLD
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-xs text-muted-foreground">
                              {new Date(r.created_at).toLocaleDateString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: NOTIFICATIONS SYSTEM */}
            {activeTab === "notifications" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="glass p-6 space-y-4">
                  <h3 className="font-display font-bold text-lg">Broadcast Notification</h3>
                  <p className="text-sm text-muted-foreground">
                    Instantly broadcast a high-importance in-app notification to every registered
                    user on PrimeVest.
                  </p>

                  <div className="space-y-3">
                    <label className="block">
                      <span className="block text-xs text-muted-foreground mb-1.5">
                        Notification Title
                      </span>
                      <input
                        type="text"
                        value={notifyTitle}
                        onChange={(e) => setNotifyTitle(e.target.value)}
                        placeholder="e.g., Weekly Dividends Released!"
                        className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm focus:border-primary outline-none"
                      />
                    </label>

                    <label className="block">
                      <span className="block text-xs text-muted-foreground mb-1.5">
                        Detailed Body Message
                      </span>
                      <textarea
                        value={notifyBody}
                        onChange={(e) => setNotifyBody(e.target.value)}
                        placeholder="Describe the promotion or event details clearly..."
                        rows={4}
                        className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm focus:border-primary outline-none resize-none"
                      />
                    </label>

                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={async () => {
                          if (!notifyTitle || !notifyBody) {
                            toast.error("Please fill in both fields");
                            return;
                          }
                          try {
                            await notifyAllFn({ data: { title: notifyTitle, body: notifyBody } });
                            toast.success("Broadcast notification sent successfully!");
                            setNotifyTitle("");
                            setNotifyBody("");
                          } catch (err: any) {
                            toast.error(err.message);
                          }
                        }}
                        className="flex-1 inline-flex justify-center items-center px-4 py-2.5 rounded-xl btn-primary-glow font-semibold text-xs"
                      >
                        Broadcast to All Users
                      </button>
                      <button
                        onClick={() => {
                          if (!notifyTitle || !notifyBody) {
                            toast.error("Please fill in notification content first");
                            return;
                          }
                          setSelectedUserIds([]);
                          setIsNotifySelectedModalOpen(true);
                        }}
                        className="px-4 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 font-semibold text-xs text-muted-foreground hover:text-foreground"
                      >
                        Target Selected Users
                      </button>
                    </div>
                  </div>
                </div>

                <div className="glass p-6 space-y-4">
                  <h3 className="font-display font-bold text-lg flex items-center gap-1.5">
                    <Sparkles size={18} className="text-primary" /> Promotional Announcements
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Set a global alert bar or home page promotional announcement to display a custom
                    notification box.
                  </p>

                  <div className="space-y-4">
                    <label className="block">
                      <span className="block text-xs text-muted-foreground mb-1.5">
                        Announcements Bar Content
                      </span>
                      <input
                        type="text"
                        defaultValue={getSettingValue("promotional_announcement", "")}
                        onBlur={(e) =>
                          updateSettingMutation.mutate({
                            key: "promotional_announcement",
                            value: e.target.value,
                          })
                        }
                        placeholder="e.g., Get an extra 5% ROI on all VIP plans started before Sunday!"
                        className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm focus:border-primary outline-none"
                      />
                    </label>

                    <div className="p-4 bg-primary/10 border border-primary/20 rounded-xl">
                      <p className="text-xs text-primary font-semibold mb-1 uppercase tracking-widest">
                        Live Banner Preview
                      </p>
                      <p className="text-sm font-medium text-foreground italic">
                        {getSettingValue(
                          "promotional_announcement",
                          "No announcement set. Blur field to update.",
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: SETTINGS */}
            {activeTab === "settings" && (
              <div className="glass p-8 max-w-2xl space-y-6">
                <div>
                  <h3 className="font-display font-bold text-xl">
                    Core Site Metadata & System Operations
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Update fundamental brand identifiers, support channels, and switch
                    administrative configurations.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-white/5">
                  <label className="block">
                    <span className="block text-xs text-muted-foreground mb-1.5">
                      Website Brand Name
                    </span>
                    <input
                      type="text"
                      defaultValue={getSettingValue("site_name", "PrimeVest")}
                      onBlur={(e) =>
                        updateSettingMutation.mutate({ key: "site_name", value: e.target.value })
                      }
                      className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm focus:border-primary outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="block text-xs text-muted-foreground mb-1.5">
                      Support Email Desk
                    </span>
                    <input
                      type="email"
                      defaultValue={getSettingValue("support_email", "support@primevest.com")}
                      onBlur={(e) =>
                        updateSettingMutation.mutate({
                          key: "support_email",
                          value: e.target.value,
                        })
                      }
                      className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm focus:border-primary outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="block text-xs text-muted-foreground mb-1.5">
                      Contact Phone Desk
                    </span>
                    <input
                      type="text"
                      defaultValue={getSettingValue("contact_info", "+234 812 345 6789")}
                      onBlur={(e) =>
                        updateSettingMutation.mutate({ key: "contact_info", value: e.target.value })
                      }
                      className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm focus:border-primary outline-none"
                    />
                  </label>

                  <div className="flex flex-col justify-end">
                    <span className="block text-xs text-muted-foreground mb-1.5">Favicon URL</span>
                    <input
                      type="text"
                      defaultValue={getSettingValue("site_favicon", "/favicon.ico")}
                      onBlur={(e) =>
                        updateSettingMutation.mutate({ key: "site_favicon", value: e.target.value })
                      }
                      className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm focus:border-primary outline-none"
                    />
                  </div>
                </div>

                <div className="pt-6 border-t border-white/5 flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-sm">System Maintenance Mode</h4>
                    <p className="text-xs text-muted-foreground mt-1 max-w-sm">
                      Enabling this halts regular client trades and user dashboards with a stylized
                      service status notice.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      const curr = getSettingValue("maintenance_mode", false);
                      updateSettingMutation.mutate({ key: "maintenance_mode", value: !curr });
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold uppercase transition-colors ${getSettingValue("maintenance_mode", false) ? "bg-red-500 hover:bg-red-600 text-white shadow-glow" : "bg-white/10 hover:bg-white/15 text-muted-foreground"}`}
                  >
                    {getSettingValue("maintenance_mode", false)
                      ? "Enabled (Offline)"
                      : "Disabled (Online)"}
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* ===================== MODALS & DIALOGS ===================== */}

      {/* MODAL: ADJUST USER BALANCE */}
      {isBalanceModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            className="glass p-6 w-full max-w-md space-y-4"
          >
            <h3 className="font-display font-bold text-lg">Adjust Wallet Balance</h3>
            <p className="text-xs text-muted-foreground">
              User: <strong className="text-white">{selectedUser.full_name}</strong> (
              {selectedUser.email})
              <br />
              Current: <strong className="text-primary">{formatNaira(selectedUser.balance)}</strong>
            </p>

            <div className="space-y-3">
              <label className="block">
                <span className="block text-xs text-muted-foreground mb-1">Delta Value (₦)</span>
                <input
                  type="number"
                  placeholder="e.g., 5000 (deposit) or -2500 (debit)"
                  value={balanceDelta}
                  onChange={(e) => setBalanceDelta(e.target.value)}
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm focus:border-primary outline-none"
                />
              </label>

              <label className="block">
                <span className="block text-xs text-muted-foreground mb-1">
                  Reason (user notification)
                </span>
                <input
                  type="text"
                  placeholder="e.g., Promotional bonus reward"
                  value={balanceReason}
                  onChange={(e) => setBalanceReason(e.target.value)}
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm focus:border-primary outline-none"
                />
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setIsBalanceModalOpen(false)}
                className="px-4 py-2 text-xs rounded-xl border border-white/10 text-muted-foreground hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  const deltaVal = Number(balanceDelta);
                  if (isNaN(deltaVal) || deltaVal === 0) {
                    toast.error("Invalid adjustment amount");
                    return;
                  }
                  try {
                    await adjustBalanceFn({
                      data: { userId: selectedUser.id, delta: deltaVal, reason: balanceReason },
                    });
                    toast.success("Wallet balance updated");
                    usersQuery.refetch();
                    setIsBalanceModalOpen(false);
                    setBalanceDelta("");
                    setBalanceReason("");
                  } catch (err: any) {
                    toast.error(err.message);
                  }
                }}
                className="px-4 py-2 text-xs rounded-xl btn-primary-glow font-semibold"
              >
                Apply Change
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* MODAL: RESET PASSWORD */}
      {isPasswordModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            className="glass p-6 w-full max-w-md space-y-4"
          >
            <h3 className="font-display font-bold text-lg">Reset Account Password</h3>
            <p className="text-xs text-muted-foreground">
              User: <strong className="text-white">{selectedUser.full_name}</strong> (
              {selectedUser.email})
            </p>

            <label className="block">
              <span className="block text-xs text-muted-foreground mb-1">Enter New Password</span>
              <input
                type="password"
                placeholder="Min 6 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm focus:border-primary outline-none"
              />
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setIsPasswordModalOpen(false)}
                className="px-4 py-2 text-xs rounded-xl border border-white/10 text-muted-foreground hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  if (newPassword.length < 6) {
                    toast.error("Password must be at least 6 characters");
                    return;
                  }
                  try {
                    await resetPasswordFn({
                      data: { userId: selectedUser.id, password: newPassword },
                    });
                    toast.success("User password has been updated successfully");
                    setIsPasswordModalOpen(false);
                    setNewPassword("");
                  } catch (err: any) {
                    toast.error(err.message);
                  }
                }}
                className="px-4 py-2 text-xs rounded-xl btn-primary-glow font-semibold"
              >
                Reset Password
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* MODAL: EDIT DEPOSIT AMOUNT */}
      {isEditDepModalOpen && selectedDeposit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            className="glass p-6 w-full max-w-md space-y-4"
          >
            <h3 className="font-display font-bold text-lg">Adjust Pending Deposit Value</h3>
            <p className="text-xs text-muted-foreground">
              User: <strong className="text-white">{selectedDeposit.user_name}</strong>
              <br />
              Requested Value:{" "}
              <strong className="text-emerald-400">
                {formatNaira(Number(selectedDeposit.amount))}
              </strong>
            </p>

            <label className="block">
              <span className="block text-xs text-muted-foreground mb-1">Update Amount (₦)</span>
              <input
                type="number"
                value={editDepAmount}
                onChange={(e) => setEditDepAmount(e.target.value)}
                className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm focus:border-primary outline-none"
              />
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setIsEditDepModalOpen(false)}
                className="px-4 py-2 text-xs rounded-xl border border-white/10 text-muted-foreground hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  const amtVal = Number(editDepAmount);
                  if (isNaN(amtVal) || amtVal <= 0) {
                    toast.error("Invalid amount entered");
                    return;
                  }
                  try {
                    await editDepFn({ data: { id: selectedDeposit.id, amount: amtVal } });
                    toast.success("Deposit value modified successfully");
                    depositsQuery.refetch();
                    setIsEditDepModalOpen(false);
                  } catch (err: any) {
                    toast.error(err.message);
                  }
                }}
                className="px-4 py-2 text-xs rounded-xl btn-primary-glow font-semibold"
              >
                Update Amount
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* MODAL: REJECT DEPOSIT WITH REASON */}
      {isRejectDepModalOpen && selectedDeposit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            className="glass p-6 w-full max-w-md space-y-4"
          >
            <h3 className="font-display font-bold text-lg text-red-400">Reject Deposit Request</h3>
            <p className="text-xs text-muted-foreground">
              Declining value:{" "}
              <strong className="text-white">{formatNaira(Number(selectedDeposit.amount))}</strong>
            </p>

            <label className="block">
              <span className="block text-xs text-muted-foreground mb-1">Rejection Message</span>
              <input
                type="text"
                placeholder="e.g., Transfer payment could not be validated."
                value={rejectDepReason}
                onChange={(e) => setRejectDepReason(e.target.value)}
                className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm focus:border-primary outline-none"
              />
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setIsRejectDepModalOpen(false)}
                className="px-4 py-2 text-xs rounded-xl border border-white/10 text-muted-foreground hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  try {
                    await rejectDepFn({
                      data: { id: selectedDeposit.id, reason: rejectDepReason },
                    });
                    toast.success("Deposit rejected successfully");
                    depositsQuery.refetch();
                    setIsRejectDepModalOpen(false);
                    setRejectDepReason("");
                  } catch (err: any) {
                    toast.error(err.message);
                  }
                }}
                className="px-4 py-2 text-xs rounded-xl bg-red-500 hover:bg-red-600 font-semibold text-white"
              >
                Decline Request
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* MODAL: REJECT WITHDRAWAL WITH REASON */}
      {isRejectWdModalOpen && selectedWithdrawal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            className="glass p-6 w-full max-w-md space-y-4"
          >
            <h3 className="font-display font-bold text-lg text-red-400">
              Reject Withdrawal Request
            </h3>
            <p className="text-xs text-muted-foreground">
              Declining payout:{" "}
              <strong className="text-white">
                {formatNaira(Number(selectedWithdrawal.amount))}
              </strong>
            </p>

            <label className="block">
              <span className="block text-xs text-muted-foreground mb-1">Rejection Message</span>
              <input
                type="text"
                placeholder="e.g., Bank details provided are invalid."
                value={rejectWdReason}
                onChange={(e) => setRejectWdReason(e.target.value)}
                className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm focus:border-primary outline-none"
              />
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setIsRejectWdModalOpen(false)}
                className="px-4 py-2 text-xs rounded-xl border border-white/10 text-muted-foreground hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  try {
                    await rejectWdFn({
                      data: { id: selectedWithdrawal.id, reason: rejectWdReason },
                    });
                    toast.success("Withdrawal declined successfully");
                    withdrawalsQuery.refetch();
                    setIsRejectWdModalOpen(false);
                    setRejectWdReason("");
                  } catch (err: any) {
                    toast.error(err.message);
                  }
                }}
                className="px-4 py-2 text-xs rounded-xl bg-red-500 hover:bg-red-600 font-semibold text-white"
              >
                Decline Request
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* MODAL: CREATE / EDIT PLAN */}
      {isPlanModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            className="glass p-6 w-full max-w-lg space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <h3 className="font-display font-bold text-lg">
              {planForm.id ? "Edit Investment Plan" : "Create New Investment Plan"}
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <label className="block col-span-2">
                <span className="block text-xs text-muted-foreground mb-1">Plan Display Name</span>
                <input
                  type="text"
                  required
                  placeholder="e.g., Prime VIP Alpha"
                  value={planForm.label}
                  onChange={(e) => setPlanForm({ ...planForm, label: e.target.value })}
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm focus:border-primary outline-none"
                />
              </label>

              <label className="block">
                <span className="block text-xs text-muted-foreground mb-1">
                  Plan Key Code (unique)
                </span>
                <input
                  type="text"
                  required
                  disabled={!!planForm.id}
                  placeholder="e.g., v5"
                  value={planForm.key}
                  onChange={(e) => setPlanForm({ ...planForm, key: e.target.value })}
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm focus:border-primary outline-none disabled:opacity-50"
                />
              </label>

              <label className="block">
                <span className="block text-xs text-muted-foreground mb-1">Plan Tier Category</span>
                <select
                  value={planForm.tier}
                  onChange={(e) => setPlanForm({ ...planForm, tier: e.target.value })}
                  className="w-full rounded-xl bg-[#0b1025] border border-white/10 px-3 py-2 text-sm focus:border-primary outline-none"
                >
                  <option value="product">Product (10% daily)</option>
                  <option value="vip">VIP (13% daily)</option>
                </select>
              </label>

              <label className="block">
                <span className="block text-xs text-muted-foreground mb-1">
                  Principal Value (₦)
                </span>
                <input
                  type="number"
                  required
                  placeholder="e.g., 25000"
                  value={planForm.amount}
                  onChange={(e) => {
                    const amt = Number(e.target.value);
                    const cycle = Number(planForm.cycle_days);
                    const isVip = planForm.tier === "vip";
                    const daily = isVip ? amt * 0.13 : amt * 0.1;
                    const tot = daily * (cycle || 1);
                    setPlanForm({
                      ...planForm,
                      amount: e.target.value,
                      daily_payout: daily.toFixed(0),
                      total_payout: tot.toFixed(0) as any,
                    });
                  }}
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm focus:border-primary outline-none"
                />
              </label>

              <label className="block">
                <span className="block text-xs text-muted-foreground mb-1">
                  Daily Yield (Calculated)
                </span>
                <input
                  type="number"
                  required
                  value={planForm.daily_payout}
                  onChange={(e) => setPlanForm({ ...planForm, daily_payout: e.target.value })}
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm focus:border-primary outline-none"
                />
              </label>

              <label className="block">
                <span className="block text-xs text-muted-foreground mb-1">
                  Duration Cycle Days
                </span>
                <input
                  type="number"
                  required
                  placeholder="e.g., 16"
                  value={planForm.cycle_days}
                  onChange={(e) => {
                    const cycle = Number(e.target.value);
                    const daily = Number(planForm.daily_payout);
                    const tot = daily * cycle;
                    setPlanForm({
                      ...planForm,
                      cycle_days: e.target.value,
                      total_payout: tot.toFixed(0) as any,
                    });
                  }}
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm focus:border-primary outline-none"
                />
              </label>

              <label className="block">
                <span className="block text-xs text-muted-foreground mb-1">Sort Order ID</span>
                <input
                  type="number"
                  value={planForm.sort_order}
                  onChange={(e) => setPlanForm({ ...planForm, sort_order: e.target.value })}
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm focus:border-primary outline-none"
                />
              </label>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input
                id="plan-active-checkbox"
                type="checkbox"
                checked={planForm.active}
                onChange={(e) => setPlanForm({ ...planForm, active: e.target.checked })}
                className="w-4 h-4 rounded text-primary focus:ring-primary focus:ring-offset-background"
              />
              <label htmlFor="plan-active-checkbox" className="text-sm text-muted-foreground">
                Enabled and visible to clients
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-white/5">
              <button
                onClick={() => setIsPlanModalOpen(false)}
                className="px-4 py-2 text-xs rounded-xl border border-white/10 text-muted-foreground hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  if (
                    !planForm.key ||
                    !planForm.label ||
                    !planForm.amount ||
                    !planForm.daily_payout ||
                    !planForm.cycle_days
                  ) {
                    toast.error("Please fill in all required fields");
                    return;
                  }
                  try {
                    const payload: any = {
                      key: planForm.key,
                      label: planForm.label,
                      tier: planForm.tier as any,
                      amount: Number(planForm.amount),
                      daily_payout: Number(planForm.daily_payout),
                      cycle_days: Number(planForm.cycle_days),
                      total_payout: Number(planForm.daily_payout) * Number(planForm.cycle_days),
                      active: planForm.active,
                      sort_order: Number(planForm.sort_order),
                    };
                    if (planForm.id) payload.id = planForm.id;

                    await upsertPlanFn({ data: payload });
                    toast.success(
                      planForm.id ? "Plan updated successfully" : "Plan created successfully",
                    );
                    plansQuery.refetch();
                    setIsPlanModalOpen(false);
                  } catch (err: any) {
                    toast.error(err.message);
                  }
                }}
                className="px-4 py-2 text-xs rounded-xl btn-primary-glow font-semibold"
              >
                Save Investment Plan
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* MODAL: TARGETED NOTIFICATION MULTI-SELECT */}
      {isNotifySelectedModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            className="glass p-6 w-full max-w-lg space-y-4 max-h-[85vh] overflow-y-auto"
          >
            <h3 className="font-display font-bold text-lg">Send Targeted Notification</h3>
            <p className="text-xs text-muted-foreground">
              Select one or more active accounts to send this targeted broadcast.
            </p>

            <div className="border border-white/10 rounded-xl overflow-hidden max-h-48 overflow-y-auto divide-y divide-white/5 bg-white/5 p-2">
              {(usersQuery.data?.users ?? []).map((u) => {
                const checked = selectedUserIds.includes(u.id);
                return (
                  <div
                    key={u.id}
                    className="flex items-center justify-between p-2 hover:bg-white/5 rounded-lg"
                  >
                    <div>
                      <div className="text-xs font-semibold">{u.full_name || "Guest"}</div>
                      <div className="text-[10px] text-muted-foreground">{u.email}</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedUserIds([...selectedUserIds, u.id]);
                        } else {
                          setSelectedUserIds(selectedUserIds.filter((id) => id !== u.id));
                        }
                      }}
                      className="w-4 h-4 rounded text-primary focus:ring-primary"
                    />
                  </div>
                );
              })}
            </div>

            <div className="flex justify-between items-center text-xs text-muted-foreground border-t border-white/5 pt-3">
              <span>{selectedUserIds.length} users selected</span>
              <button
                onClick={() =>
                  setSelectedUserIds(
                    selectedUserIds.length === (usersQuery.data?.users.length ?? 0)
                      ? []
                      : (usersQuery.data?.users ?? []).map((x) => x.id),
                  )
                }
                className="text-primary hover:underline"
              >
                Toggle All
              </button>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setIsNotifySelectedModalOpen(false)}
                className="px-4 py-2 text-xs rounded-xl border border-white/10 text-muted-foreground hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                disabled={selectedUserIds.length === 0}
                onClick={async () => {
                  try {
                    await notifySelectedFn({
                      data: { userIds: selectedUserIds, title: notifyTitle, body: notifyBody },
                    });
                    toast.success("Targeted notification sent!");
                    setNotifyTitle("");
                    setNotifyBody("");
                    setIsNotifySelectedModalOpen(false);
                  } catch (err: any) {
                    toast.error(err.message);
                  }
                }}
                className="px-4 py-2 text-xs rounded-xl btn-primary-glow font-semibold disabled:opacity-50"
              >
                Send Notification
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* DIALOG: VIEW PROOF RECEIPT MOCKUP */}
      {selectedDeposit && (
        <AnimatePresence>
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white text-[#050816] p-8 rounded-3xl w-full max-w-sm relative shadow-2xl font-mono"
            >
              <div
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-800 cursor-pointer"
                onClick={() => setSelectedDeposit(null)}
              >
                <XCircle size={22} />
              </div>

              <div className="flex flex-col items-center text-center border-b border-dashed border-slate-300 pb-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-2">
                  <Landmark size={24} className="text-slate-700" />
                </div>
                <h3 className="text-sm font-bold uppercase tracking-wider">
                  PrimeVest Transaction Slip
                </h3>
                <p className="text-[10px] text-slate-400">
                  Payment Reference Code: {selectedDeposit.id.slice(0, 18).toUpperCase()}
                </p>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Investor:</span>
                  <span className="font-bold">{selectedDeposit.user_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Email:</span>
                  <span className="font-bold text-[10px] truncate max-w-[180px]">
                    {selectedDeposit.user_email}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Method:</span>
                  <span className="font-bold uppercase">
                    {selectedDeposit.method.replace("_", " ")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Date/Time:</span>
                  <span className="font-bold">
                    {new Date(selectedDeposit.created_at).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Audit Status:</span>
                  <span
                    className={`font-bold uppercase ${selectedDeposit.status === "approved" ? "text-emerald-600" : selectedDeposit.status === "rejected" ? "text-red-600" : "text-amber-600"}`}
                  >
                    {selectedDeposit.status}
                  </span>
                </div>

                <div className="border-t border-dashed border-slate-300 pt-3 flex justify-between items-center">
                  <span className="text-slate-400 text-sm font-bold">TOTAL AMOUNT:</span>
                  <span className="text-lg font-bold text-slate-800">
                    {formatNaira(Number(selectedDeposit.amount))}
                  </span>
                </div>
              </div>

              <div className="mt-6 text-center text-[9px] text-slate-400">
                Processed via secure gateway.
                <br />
                PrimeVest Network Operations.
              </div>
            </motion.div>
          </div>
        </AnimatePresence>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  desc,
  icon: Icon,
  color,
}: {
  title: string;
  value: string | number;
  desc: string;
  icon: any;
  color: string;
}) {
  return (
    <div className="glass p-6 relative overflow-hidden flex flex-col justify-between h-36">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            {title}
          </p>
          <p className="text-2xl font-bold font-display mt-2 text-white">{value}</p>
        </div>
        <div className={`p-2.5 rounded-xl bg-gradient-to-r ${color} text-white shrink-0 shadow-sm`}>
          <Icon size={18} />
        </div>
      </div>
      <p className="text-xs text-muted-foreground mt-4 font-medium">{desc}</p>
    </div>
  );
}
