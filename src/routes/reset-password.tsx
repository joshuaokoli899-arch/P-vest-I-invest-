import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset password — PrimeVest" },
      { name: "description", content: "Choose a new password for your PrimeVest account." },
    ],
  }),
  component: ResetPage,
});

function ResetPage() {
  const navigate = useNavigate();
  const [pw, setPw] = useState("");
  const [loading, setLoading] = useState(false);
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password: pw });
    setLoading(false);
    if (error) toast.error(error.message);
    else {
      toast.success("Password updated. Signing you in...");
      navigate({ to: "/dashboard" });
    }
  }
  return (
    <div className="min-h-screen grid place-items-center px-4">
      <div className="glass w-full max-w-md p-8">
        <h1 className="text-3xl font-bold">Set a new password</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Choose a strong password (min 6 characters).
        </p>
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="block text-sm text-muted-foreground mb-1">New password</span>
            <input
              required
              minLength={6}
              type="password"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 focus:border-primary outline-none"
            />
          </label>
          <button
            disabled={loading}
            className="w-full inline-flex justify-center items-center gap-2 px-6 py-3 rounded-xl btn-primary-glow font-semibold disabled:opacity-60"
          >
            {loading ? <Loader2 className="animate-spin" size={16} /> : "Update password"}
          </button>
        </form>
      </div>
    </div>
  );
}
