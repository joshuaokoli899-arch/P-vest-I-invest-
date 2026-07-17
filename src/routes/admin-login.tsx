import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useServerFn } from "@tanstack/react-start";
import { ensureAdminUser } from "@/lib/admin.functions";
import { toast } from "sonner";
import { motion } from "motion/react";
import { ArrowRight, Eye, EyeOff, Loader2, ShieldAlert } from "lucide-react";

export const Route = createFileRoute("/admin-login")({
  head: () => ({
    meta: [
      { title: "Admin Portal — PrimeVest" },
      { name: "description", content: "Secure admin portal login page." },
    ],
  }),
  component: AdminLoginPage,
});

function AdminLoginPage() {
  const navigate = useNavigate();
  const triggerEnsureAdmin = useServerFn(ensureAdminUser);
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    supabase.auth.getUser().then(({ data: userRes }) => {
      if (userRes.user) {
        supabase
          .rpc("has_role", { _user_id: userRes.user.id, _role: "admin" as const })
          .then(({ data: isAdmin }) => {
            if (isAdmin) {
              navigate({ to: "/admin" });
            }
          });
      }
    });
  }, [navigate]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      // Validate credentials entered
      const isExactAdmin =
        username.trim().toUpperCase() === "ADMIN" && password === "@Joshua0066677";

      if (!isExactAdmin) {
        throw new Error("Invalid admin credentials");
      }

      // Call server function to ensure user and roles are active in the database
      await triggerEnsureAdmin();

      // Sign in with the mapped admin email
      const { error } = await supabase.auth.signInWithPassword({
        email: "admin@primevest.com",
        password: "@Joshua0066677",
      });

      if (error) throw error;

      toast.success("Welcome, Admin!");
      navigate({ to: "/admin" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-radial from-slate-900 to-[#050816]">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-md glass p-8 relative overflow-hidden"
      >
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-violet-600 via-purple-500 to-indigo-600" />

        <div className="flex flex-col items-center text-center mb-8">
          <Link to="/" className="flex items-center gap-2 mb-6">
            <div className="grid h-10 w-10 place-items-center rounded-xl btn-primary-glow font-display font-bold text-lg">
              P
            </div>
            <span className="font-display text-2xl font-bold">
              Prime<span className="gradient-text">Vest</span>
            </span>
          </Link>

          <div className="p-3 bg-red-500/10 text-red-400 rounded-2xl mb-3">
            <ShieldAlert size={24} />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Admin Portal</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Authorized administrative access only.
          </p>
        </div>

        <form onSubmit={onSubmit} className="space-y-5">
          <div>
            <label className="block text-sm text-muted-foreground mb-1.5" htmlFor="admin-username">
              Username
            </label>
            <input
              id="admin-username"
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="ADMIN"
              className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 focus:border-primary outline-none transition-all placeholder:text-muted-foreground/30"
              autoComplete="username"
            />
          </div>

          <div>
            <label className="block text-sm text-muted-foreground mb-1.5" htmlFor="admin-password">
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPw ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 pr-11 focus:border-primary outline-none transition-all"
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            disabled={loading}
            type="submit"
            className="w-full mt-6 inline-flex justify-center items-center gap-2 px-6 py-3 rounded-xl btn-primary-glow font-semibold disabled:opacity-60 text-sm"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={16} />
            ) : (
              <>
                Access Dashboard <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          <Link to="/" className="hover:underline hover:text-foreground">
            Return to Homepage
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
