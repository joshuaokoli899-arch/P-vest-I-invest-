import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

async function isAdmin(ctx: {
  supabase: SupabaseClient<Database>;
  userId: string;
}): Promise<boolean> {
  const { data } = await ctx.supabase.rpc("has_role", { _user_id: ctx.userId, _role: "admin" });
  return !!data;
}

// ---- User-facing ----
export const createTicket = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { subject: string; body: string }) => input)
  .handler(async ({ data, context }) => {
    if (!data.subject.trim() || !data.body.trim()) throw new Error("Subject and message required");
    const { data: t, error } = await context.supabase
      .from("support_tickets")
      .insert({ user_id: context.userId, subject: data.subject.slice(0, 200), status: "open" })
      .select()
      .single();
    if (error) throw new Error(error.message);
    const { error: mErr } = await context.supabase.from("ticket_messages").insert({
      ticket_id: t.id,
      sender_id: context.userId,
      is_admin: false,
      body: data.body.slice(0, 4000),
    });
    if (mErr) throw new Error(mErr.message);
    return { id: t.id };
  });

export const listMyTickets = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("support_tickets")
      .select("*")
      .eq("user_id", context.userId)
      .order("last_message_at", { ascending: false });
    if (error) throw new Error(error.message);
    return { tickets: data };
  });

export const getTicket = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => input)
  .handler(async ({ data, context }) => {
    const { data: t, error } = await context.supabase
      .from("support_tickets")
      .select("*")
      .eq("id", data.id)
      .single();
    if (error) throw new Error(error.message);
    const { data: msgs } = await context.supabase
      .from("ticket_messages")
      .select("*")
      .eq("ticket_id", data.id)
      .order("created_at", { ascending: true });
    return { ticket: t, messages: msgs ?? [] };
  });

export const postMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { ticketId: string; body: string }) => input)
  .handler(async ({ data, context }) => {
    if (!data.body.trim()) throw new Error("Message required");
    const admin = await isAdmin(context);
    const { error } = await context.supabase.from("ticket_messages").insert({
      ticket_id: data.ticketId,
      sender_id: context.userId,
      is_admin: admin,
      body: data.body.slice(0, 4000),
    });
    if (error) throw new Error(error.message);
    await context.supabase
      .from("support_tickets")
      .update({ last_message_at: new Date().toISOString(), status: admin ? "pending" : "open" })
      .eq("id", data.ticketId);
    return { ok: true };
  });

// ---- Admin ----
export const listAllTickets = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    if (!(await isAdmin(context))) throw new Error("Forbidden");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("support_tickets")
      .select("*")
      .order("last_message_at", { ascending: false })
      .limit(500);
    if (error) throw new Error(error.message);
    const ids = Array.from(new Set(data.map((t) => t.user_id)));
    const { data: profs } = await supabaseAdmin
      .from("profiles")
      .select("id,full_name,email")
      .in("id", ids);
    const map = new Map((profs ?? []).map((p) => [p.id, p]));
    return {
      tickets: data.map((t) => ({
        ...t,
        user_name: map.get(t.user_id)?.full_name ?? "",
        user_email: map.get(t.user_id)?.email ?? "",
      })),
    };
  });

export const setTicketStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string; status: "open" | "pending" | "closed" }) => input)
  .handler(async ({ data, context }) => {
    if (!(await isAdmin(context))) throw new Error("Forbidden");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("support_tickets")
      .update({ status: data.status })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
