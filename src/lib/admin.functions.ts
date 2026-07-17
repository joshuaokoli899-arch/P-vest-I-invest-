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
  if (!data) throw new Error("Forbidden: admin only");
}

// ===================== USERS =====================
export const listUsers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 500 });
    if (error) throw new Error(error.message);

    const ids = data.users.map((u) => u.id);
    const [{ data: profs }, { data: roles }] = await Promise.all([
      supabaseAdmin.from("profiles").select("id,balance,referral_code,referred_by").in("id", ids),
      supabaseAdmin.from("user_roles").select("user_id,role").in("user_id", ids),
    ]);
    const profMap = new Map((profs ?? []).map((p) => [p.id, p]));
    const roleMap = new Map<string, string[]>();
    (roles ?? []).forEach((r) => {
      const arr = roleMap.get(r.user_id) ?? [];
      arr.push(r.role);
      roleMap.set(r.user_id, arr);
    });

    return {
      users: data.users.map((u) => ({
        id: u.id,
        email: u.email ?? "",
        full_name: (u.user_metadata?.full_name as string) ?? "",
        phone: (u.user_metadata?.phone as string) ?? u.phone ?? "",
        email_confirmed_at: u.email_confirmed_at ?? null,
        banned_until: (u as { banned_until?: string | null }).banned_until ?? null,
        created_at: u.created_at,
        last_sign_in_at: u.last_sign_in_at ?? null,
        balance: Number(profMap.get(u.id)?.balance ?? 0),
        referral_code: profMap.get(u.id)?.referral_code ?? "",
        roles: roleMap.get(u.id) ?? [],
      })),
    };
  });

export const toggleEmailConfirmation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { userId: string; confirm: boolean }) => input)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: result, error } = await supabaseAdmin.auth.admin.updateUserById(data.userId, {
      email_confirm: data.confirm,
    });
    if (error) throw new Error(error.message);
    return { id: result.user.id, email_confirmed_at: result.user.email_confirmed_at ?? null };
  });

export const setUserRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { userId: string; role: "admin" | "user"; grant: boolean }) => input)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (data.grant) {
      const { error } = await supabaseAdmin
        .from("user_roles")
        .insert({ user_id: data.userId, role: data.role });
      if (error && !error.message.includes("duplicate")) throw new Error(error.message);
    } else {
      const { error } = await supabaseAdmin
        .from("user_roles")
        .delete()
        .eq("user_id", data.userId)
        .eq("role", data.role);
      if (error) throw new Error(error.message);
    }
    return { ok: true };
  });

export const banUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { userId: string; ban: boolean }) => input)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.auth.admin.updateUserById(data.userId, {
      ban_duration: data.ban ? "876000h" : "none",
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adjustBalance = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { userId: string; delta: number; reason?: string }) => input)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: prof, error: e1 } = await supabaseAdmin
      .from("profiles")
      .select("balance")
      .eq("id", data.userId)
      .single();
    if (e1) throw new Error(e1.message);
    const next = Number(prof.balance) + data.delta;
    const { error: e2 } = await supabaseAdmin
      .from("profiles")
      .update({ balance: next })
      .eq("id", data.userId);
    if (e2) throw new Error(e2.message);
    if (data.reason) {
      await supabaseAdmin.from("notifications").insert({
        user_id: data.userId,
        title: data.delta >= 0 ? "Balance credited" : "Balance debited",
        body: `${data.delta >= 0 ? "+" : ""}₦${Math.abs(data.delta).toLocaleString()} — ${data.reason}`,
      });
    }
    return { balance: next };
  });

// ===================== DEPOSITS =====================
export const listDeposits = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { status?: string } | undefined) => input ?? {})
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    let q = supabaseAdmin
      .from("deposits")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500);
    if (data.status) q = q.eq("status", data.status);
    const { data: deps, error } = await q;
    if (error) throw new Error(error.message);
    const ids = Array.from(new Set(deps.map((d) => d.user_id)));
    const { data: profs } = await supabaseAdmin
      .from("profiles")
      .select("id,full_name,email")
      .in("id", ids);
    const map = new Map((profs ?? []).map((p) => [p.id, p]));
    return {
      deposits: deps.map((d) => ({
        ...d,
        user_name: map.get(d.user_id)?.full_name ?? "",
        user_email: map.get(d.user_id)?.email ?? "",
      })),
    };
  });

export const approveDeposit = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => input)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: dep, error } = await supabaseAdmin
      .from("deposits")
      .select("*")
      .eq("id", data.id)
      .single();
    if (error) throw new Error(error.message);
    if (dep.status === "approved") return { ok: true, alreadyApproved: true };
    const { error: e2 } = await supabaseAdmin
      .from("deposits")
      .update({ status: "approved" })
      .eq("id", data.id);
    if (e2) throw new Error(e2.message);
    const { data: prof } = await supabaseAdmin
      .from("profiles")
      .select("balance")
      .eq("id", dep.user_id)
      .single();
    const next = Number(prof?.balance ?? 0) + Number(dep.amount);
    await supabaseAdmin.from("profiles").update({ balance: next }).eq("id", dep.user_id);
    await supabaseAdmin.from("notifications").insert({
      user_id: dep.user_id,
      title: "Deposit approved",
      body: `Your deposit of ₦${Number(dep.amount).toLocaleString()} has been credited.`,
    });
    return { ok: true };
  });

export const rejectDeposit = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string; reason?: string }) => input)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: dep, error } = await supabaseAdmin
      .from("deposits")
      .update({ status: "rejected" })
      .eq("id", data.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    await supabaseAdmin.from("notifications").insert({
      user_id: dep.user_id,
      title: "Deposit rejected",
      body: data.reason ?? "Your deposit request was not approved.",
    });
    return { ok: true };
  });

// ===================== WITHDRAWALS =====================
export const listWithdrawals = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { status?: string } | undefined) => input ?? {})
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    let q = supabaseAdmin
      .from("withdrawals")
      .select("*")
      .order("requested_at", { ascending: false })
      .limit(500);
    if (data.status) q = q.eq("status", data.status);
    const { data: wds, error } = await q;
    if (error) throw new Error(error.message);
    const ids = Array.from(new Set(wds.map((w) => w.user_id)));
    const { data: profs } = await supabaseAdmin
      .from("profiles")
      .select("id,full_name,email,balance")
      .in("id", ids);
    const map = new Map((profs ?? []).map((p) => [p.id, p]));
    return {
      withdrawals: wds.map((w) => ({
        ...w,
        user_name: map.get(w.user_id)?.full_name ?? "",
        user_email: map.get(w.user_id)?.email ?? "",
        user_balance: Number(map.get(w.user_id)?.balance ?? 0),
      })),
    };
  });

export const approveWithdrawal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => input)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: w, error } = await supabaseAdmin
      .from("withdrawals")
      .select("*")
      .eq("id", data.id)
      .single();
    if (error) throw new Error(error.message);
    if (w.status === "approved") return { ok: true, alreadyApproved: true };
    const { data: prof } = await supabaseAdmin
      .from("profiles")
      .select("balance")
      .eq("id", w.user_id)
      .single();
    const current = Number(prof?.balance ?? 0);
    if (current < Number(w.amount))
      throw new Error(`Insufficient balance (₦${current.toLocaleString()})`);
    await supabaseAdmin
      .from("profiles")
      .update({ balance: current - Number(w.amount) })
      .eq("id", w.user_id);
    await supabaseAdmin.from("withdrawals").update({ status: "approved" }).eq("id", data.id);
    await supabaseAdmin.from("notifications").insert({
      user_id: w.user_id,
      title: "Withdrawal approved",
      body: `₦${Number(w.amount).toLocaleString()} has been sent.`,
    });
    return { ok: true };
  });

export const rejectWithdrawal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string; reason?: string }) => input)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: w, error } = await supabaseAdmin
      .from("withdrawals")
      .update({ status: "rejected" })
      .eq("id", data.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    await supabaseAdmin.from("notifications").insert({
      user_id: w.user_id,
      title: "Withdrawal rejected",
      body: data.reason ?? "Your withdrawal request was not approved.",
    });
    return { ok: true };
  });

// ===================== STATS =====================
export const adminStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [users, invs, deps, wds] = await Promise.all([
      supabaseAdmin.from("profiles").select("id,created_at,balance"),
      supabaseAdmin.from("investments").select("amount,status,total_payout,created_at"),
      supabaseAdmin.from("deposits").select("amount,status,created_at"),
      supabaseAdmin.from("withdrawals").select("amount,status,requested_at"),
    ]);
    const usersRows = users.data ?? [];
    const invRows = invs.data ?? [];
    const depRows = deps.data ?? [];
    const wdRows = wds.data ?? [];

    const activeInv = invRows.filter((i) => i.status === "active");
    const pendingDeps = depRows.filter((d) => d.status === "pending").length;
    const pendingWds = wdRows.filter((w) => w.status === "pending").length;
    const totalAum = activeInv.reduce((s, i) => s + Number(i.amount), 0);
    const totalPaidOut = wdRows
      .filter((w) => w.status === "approved")
      .reduce((s, w) => s + Number(w.amount), 0);
    const totalDeposited = depRows
      .filter((d) => d.status === "approved")
      .reduce((s, d) => s + Number(d.amount), 0);

    // 30-day buckets
    const days: string[] = [];
    const now = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      days.push(d.toISOString().slice(0, 10));
    }
    const bucket = (rows: { d: string; v: number }[]) => {
      const map = new Map(days.map((d) => [d, 0]));
      for (const r of rows) if (map.has(r.d)) map.set(r.d, (map.get(r.d) ?? 0) + r.v);
      return days.map((d) => ({ day: d.slice(5), value: map.get(d) ?? 0 }));
    };
    const signups = bucket(usersRows.map((u) => ({ d: u.created_at.slice(0, 10), v: 1 })));
    const depositsChart = bucket(
      depRows
        .filter((d) => d.status === "approved")
        .map((d) => ({ d: d.created_at.slice(0, 10), v: Number(d.amount) })),
    );
    const withdrawalsChart = bucket(
      wdRows
        .filter((w) => w.status === "approved")
        .map((w) => ({ d: w.requested_at.slice(0, 10), v: Number(w.amount) })),
    );

    return {
      totalUsers: usersRows.length,
      activeInvestments: activeInv.length,
      pendingDeps,
      pendingWds,
      totalAum,
      totalPaidOut,
      totalDeposited,
      signups,
      depositsChart,
      withdrawalsChart,
    };
  });

// ===================== ADMIN SETUP & ACTIONS =====================

export const ensureAdminUser = createServerFn({ method: "POST" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  // Check if admin user exists in auth
  const { data: users, error: listError } = await supabaseAdmin.auth.admin.listUsers();
  if (listError) throw new Error(listError.message);

  let adminAuthUser = users.users.find((u) => u.email === "admin@primevest.com");
  let userId = adminAuthUser?.id;

  if (!adminAuthUser) {
    // Create admin user
    const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email: "admin@primevest.com",
      password: "@Joshua0066677",
      email_confirm: true,
      user_metadata: {
        full_name: "Admin Manager",
      },
    });
    if (createError) throw new Error(createError.message);
    adminAuthUser = newUser.user;
    userId = newUser.user.id;
  } else {
    // Keep password and confirmation in sync
    const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(userId!, {
      password: "@Joshua0066677",
      email_confirm: true,
    });
    if (updateError) throw new Error(updateError.message);
  }

  // Ensure user_roles has admin role
  const { data: roles, error: rolesError } = await supabaseAdmin
    .from("user_roles")
    .select("*")
    .eq("user_id", userId!)
    .eq("role", "admin");

  if (rolesError) throw new Error(rolesError.message);

  if (!roles || roles.length === 0) {
    const { error: roleInsertError } = await supabaseAdmin
      .from("user_roles")
      .insert({ user_id: userId!, role: "admin" });
    if (roleInsertError) throw new Error(roleInsertError.message);
  }

  return { success: true };
});

export const deleteUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { userId: string }) => input)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.auth.admin.deleteUser(data.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const resetUserPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { userId: string; password: string }) => input)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.auth.admin.updateUserById(data.userId, {
      password: data.password,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const editDeposit = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string; amount: number }) => input)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("deposits")
      .update({ amount: data.amount })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const sendNotificationToAll = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { title: string; body: string }) => input)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: users, error: userError } = await supabaseAdmin.from("profiles").select("id");
    if (userError) throw new Error(userError.message);

    if (users && users.length > 0) {
      const inserts = users.map((u) => ({
        user_id: u.id,
        title: data.title,
        body: data.body,
        read: false,
      }));
      const { error } = await supabaseAdmin.from("notifications").insert(inserts);
      if (error) throw new Error(error.message);
    }
    return { ok: true };
  });

export const sendNotificationToSelected = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { userIds: string[]; title: string; body: string }) => input)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (data.userIds.length > 0) {
      const inserts = data.userIds.map((uid) => ({
        user_id: uid,
        title: data.title,
        body: data.body,
        read: false,
      }));
      const { error } = await supabaseAdmin.from("notifications").insert(inserts);
      if (error) throw new Error(error.message);
    }
    return { ok: true };
  });
