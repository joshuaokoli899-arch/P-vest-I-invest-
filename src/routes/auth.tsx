import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { motion } from "motion/react";
import { ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";

type Mode = "login" | "signup";

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>): { mode?: Mode; ref?: string } => ({
    mode: search.mode === "signup" ? "signup" : "login",
    ref: typeof search.ref === "string" ? search.ref : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Login or Sign up — PrimeVest" },
      {
        name: "description",
        content: "Sign in to PrimeVest or create your account to claim your ₦500 welcome bonus.",
      },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { mode: initialMode, ref } = Route.useSearch();
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>(initialMode ?? "login");
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [form, setForm] = useState({
    email: "",
    password: "",
    fullName: "",
    phone: "",
    referral: ref ?? "",
  });

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/dashboard" });
    });
  }, [navigate]);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [k]: e.target.value });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email: form.email,
          password: form.password,
          options: {
            emailRedirectTo: window.location.origin + "/dashboard",
            data: {
              full_name: form.fullName,
              phone: form.phone,
              referral_code: form.referral || null,
            },
          },
        });
        if (error) throw error;
        toast.success("Account created! Check your email to verify, then sign in.");
        setMode("login");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: form.email,
          password: form.password,
        });
        if (error) throw error;
        toast.success("Welcome back!");
        navigate({ to: "/dashboard" });
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div
        className="hidden lg:flex flex-col justify-between p-12 relative overflow-hidden"
        style={{ background: "var(--gradient-primary)" }}
      >
        <Link to="/" className="flex items-center gap-2 text-white">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-white/15 backdrop-blur font-display font-bold">
            P
          </div>
          <span className="font-display text-xl font-bold">PrimeVest</span>
        </Link>
        <div className="text-white relative z-10">
          <h2 className="font-display text-4xl font-bold leading-tight">
            Grow your wealth with
            <br />
            precision.
          </h2>
          <p className="mt-4 text-white/85 max-w-md">
            Join thousands of investors earning up to 13% daily on secure, guaranteed plans.
          </p>
        </div>
        <div className="absolute -bottom-20 -right-20 w-96 h-96 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-white/10 blur-3xl" />
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <Link to="/" className="lg:hidden flex items-center gap-2 mb-8">
            <div className="grid h-9 w-9 place-items-center rounded-xl btn-primary-glow font-display font-bold">
              P
            </div>
            <span className="font-display text-xl font-bold">
              Prime<span className="gradient-text">Vest</span>
            </span>
          </Link>
          <h1 className="text-3xl font-bold">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {mode === "login"
              ? "Sign in to access your dashboard."
              : "Get your ₦500 welcome bonus in seconds."}
          </p>

          <div className="mt-6 grid grid-cols-2 p-1 rounded-xl bg-white/5 border border-white/10">
            <button
              onClick={() => setMode("login")}
              className={`py-2 rounded-lg text-sm font-medium transition-all ${mode === "login" ? "btn-primary-glow" : "text-muted-foreground"}`}
            >
              Login
            </button>
            <button
              onClick={() => setMode("signup")}
              className={`py-2 rounded-lg text-sm font-medium transition-all ${mode === "signup" ? "btn-primary-glow" : "text-muted-foreground"}`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            {mode === "signup" && (
              <>
                <Field
                  label="Full name"
                  type="text"
                  value={form.fullName}
                  onChange={set("fullName")}
                  required
                />
                <Field
                  label="Phone"
                  type="tel"
                  value={form.phone}
                  onChange={set("phone")}
                  placeholder="+234..."
                />
              </>
            )}
            <Field
              label="Email"
              type="email"
              value={form.email}
              onChange={set("email")}
              required
              autoComplete="email"
            />
            <div>
              <label className="block text-sm text-muted-foreground mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPw ? "text" : "password"}
                  value={form.password}
                  onChange={set("password")}
                  required
                  minLength={6}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 pr-11 focus:border-primary outline-none"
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
            {mode === "signup" && (
              <Field
                label="Referral code (optional)"
                type="text"
                value={form.referral}
                onChange={set("referral")}
              />
            )}
            {mode === "login" && (
              <div className="text-right">
                <Link to="/forgot-password" className="text-sm text-primary hover:underline">
                  Forgot password?
                </Link>
              </div>
            )}

            <button
              disabled={loading}
              type="submit"
              className="w-full inline-flex justify-center items-center gap-2 px-6 py-3 rounded-xl btn-primary-glow font-semibold disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={16} />
              ) : (
                <>
                  {mode === "login" ? "Sign in" : "Create account"} <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {mode === "login" ? "New to PrimeVest?" : "Already have an account?"}{" "}
            <button
              onClick={() => setMode(mode === "login" ? "signup" : "login")}
              className="text-primary hover:underline font-medium"
            >
              {mode === "login" ? "Create an account" : "Sign in"}
            </button>
          </p>
        </motion.div>
      </div>
    </div>
  );
}

function Field({
  label,
  ...props
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="block text-sm text-muted-foreground mb-1">{label}</span>
      <input
        {...props}
        className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 focus:border-primary outline-none"
      />
    </label>
  );
}
