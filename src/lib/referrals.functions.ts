import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

async function assertAdmin(ctx: { supabase: SupabaseClient<Database>; userId: string }) {
  const { data, error } = await ctx.supabase.rpc("has_role", {
    _user_id: ctx.userId,
    _role: "admin",
  });
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Forbidden");
}

export const listReferralsAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("referrals")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw new Error(error.message);
    const ids = Array.from(
      new Set([...data.map((r) => r.referrer_id), ...data.map((r) => r.referred_user_id)]),
    );
    const { data: profs } = await supabaseAdmin
      .from("profiles")
      .select("id,full_name,email")
      .in("id", ids);
    const map = new Map((profs ?? []).map((p) => [p.id, p]));
    return {
      referrals: data.map((r) => ({
        ...r,
        referrer_name:
          map.get(r.referrer_id)?.full_name ??
          map.get(r.referrer_id)?.email ??
          r.referrer_id.slice(0, 8),
        referred_name:
          map.get(r.referred_user_id)?.full_name ??
          map.get(r.referred_user_id)?.email ??
          r.referred_user_id.slice(0, 8),
      })),
    };
  });

export const updateReferral = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string; bonus_amount?: number; withdrawable?: boolean }) => input)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const patch: { bonus_amount?: number; withdrawable?: boolean } = {};
    if (typeof data.bonus_amount === "number") patch.bonus_amount = data.bonus_amount;
    if (typeof data.withdrawable === "boolean") patch.withdrawable = data.withdrawable;
    const { error } = await supabaseAdmin.from("referrals").update(patch).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const getSettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.from("app_settings").select("*");
    if (error) throw new Error(error.message);
    return { settings: data };
  });

export const setSetting = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { key: string; value: unknown }) => input)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("app_settings")
      .upsert({ key: data.key, value: data.value, updated_at: new Date().toISOString() });
    if (error) throw new Error(error.message);
    return { ok: true };
  });
