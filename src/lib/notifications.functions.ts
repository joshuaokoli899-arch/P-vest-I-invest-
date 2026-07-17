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

export const broadcastNotification = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: {
      title: string;
      body: string;
      audience: "all" | "active_investors" | "single";
      userId?: string;
    }) => input,
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    let ids: string[] = [];
    if (data.audience === "single") {
      if (!data.userId) throw new Error("userId required");
      ids = [data.userId];
    } else if (data.audience === "active_investors") {
      const { data: rows } = await supabaseAdmin
        .from("investments")
        .select("user_id")
        .eq("status", "active");
      ids = Array.from(new Set((rows ?? []).map((r) => r.user_id)));
    } else {
      const { data: rows } = await supabaseAdmin.from("profiles").select("id");
      ids = (rows ?? []).map((r) => r.id);
    }
    if (!ids.length) return { count: 0 };
    const payload = ids.map((user_id) => ({ user_id, title: data.title, body: data.body }));
    // batch
    for (let i = 0; i < payload.length; i += 500) {
      const { error } = await supabaseAdmin.from("notifications").insert(payload.slice(i, i + 500));
      if (error) throw new Error(error.message);
    }
    return { count: ids.length };
  });

export const listRecentBroadcasts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("notifications")
      .select("title,body,created_at,user_id")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw new Error(error.message);
    // group by title+body+created_at (minute)
    const groups = new Map<
      string,
      { title: string; body: string | null; created_at: string; count: number }
    >();
    for (const n of data) {
      const key = `${n.title}|${n.body ?? ""}|${n.created_at.slice(0, 16)}`;
      const cur = groups.get(key);
      if (cur) cur.count += 1;
      else groups.set(key, { title: n.title, body: n.body, created_at: n.created_at, count: 1 });
    }
    return { broadcasts: Array.from(groups.values()).slice(0, 50) };
  });
