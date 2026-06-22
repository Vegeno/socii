import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function assertAdmin(ctx: { supabase: any; userId: string }) {
  const { data, error } = await ctx.supabase.rpc("has_role", { _user_id: ctx.userId, _role: "admin" });
  if (error || !data) throw new Error("Forbidden");
}

function token() {
  const arr = new Uint8Array(18);
  (globalThis.crypto || require("crypto").webcrypto).getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
}

// INVITES (admin-only)
export const adminListInvites = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data } = await context.supabase
      .from("admin_invites")
      .select("id,email,token,expires_at,accepted_at,created_at")
      .order("created_at", { ascending: false });
    return data ?? [];
  });

export const adminCreateInvite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ email: z.string().email().toLowerCase() }).parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const t = token();
    const { error } = await context.supabase.from("admin_invites").insert({
      email: data.email,
      token: t,
      invited_by: context.userId,
    });
    if (error) throw new Error(error.message);
    return { ok: true, token: t };
  });

export const adminDeleteInvite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("admin_invites").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// APPLICATIONS
export const submitAdminApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({
      name: z.string().trim().min(1).max(120),
      token: z.string().min(8).max(128),
    }).parse(d),
  )
  .handler(async ({ context, data }) => {
    const sb = context.supabase;
    const { data: invite } = await sb
      .from("admin_invites")
      .select("id,email,expires_at,accepted_at")
      .eq("token", data.token)
      .maybeSingle();
    if (!invite) throw new Error("Invalid or expired invite");
    if (invite.accepted_at) throw new Error("Invite already used");
    if (new Date(invite.expires_at).getTime() < Date.now()) throw new Error("Invite expired");

    const { data: me } = await sb.auth.getUser();
    const email = me.user?.email ?? "";
    if (email.toLowerCase() !== invite.email.toLowerCase()) {
      throw new Error("This invite is for a different email address");
    }

    const { error: appErr } = await sb.from("admin_applications").upsert(
      { user_id: context.userId, name: data.name, email, status: "pending" },
      { onConflict: "user_id" },
    );
    if (appErr) throw new Error(appErr.message);

    await sb.from("admin_invites").update({ accepted_at: new Date().toISOString() }).eq("id", invite.id);
    return { ok: true };
  });

export const adminListApplications = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data } = await context.supabase
      .from("admin_applications")
      .select("*")
      .order("created_at", { ascending: false });
    return data ?? [];
  });

export const adminDecideApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ id: z.string().uuid(), decision: z.enum(["approved", "rejected"]) }).parse(d),
  )
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const sb = context.supabase;
    const { data: app } = await sb.from("admin_applications").select("user_id,status").eq("id", data.id).maybeSingle();
    if (!app) throw new Error("Application not found");
    const { error: upErr } = await sb
      .from("admin_applications")
      .update({ status: data.decision, decided_by: context.userId, decided_at: new Date().toISOString() })
      .eq("id", data.id);
    if (upErr) throw new Error(upErr.message);
    if (data.decision === "approved") {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      await supabaseAdmin.from("user_roles").upsert({ user_id: app.user_id, role: "admin" as any }, { onConflict: "user_id,role" });
    }
    return { ok: true };
  });

// PASSWORD RESET REQUESTS
export const submitPasswordResetRequest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ reason: z.string().trim().max(500).nullish() }).parse(d))
  .handler(async ({ context, data }) => {
    const sb = context.supabase;
    const { data: me } = await sb.auth.getUser();
    const email = me.user?.email ?? "";
    const { error } = await sb.from("admin_password_reset_requests").insert({
      user_id: context.userId,
      email,
      reason: data.reason ?? null,
      status: "pending",
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminListPasswordResetRequests = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data } = await context.supabase
      .from("admin_password_reset_requests")
      .select("*")
      .order("created_at", { ascending: false });
    return data ?? [];
  });

export const adminDecidePasswordReset = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({
      id: z.string().uuid(),
      decision: z.enum(["approved", "rejected"]),
      new_password: z.string().min(8).max(128).optional(),
    }).parse(d),
  )
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const sb = context.supabase;
    const { data: req } = await sb
      .from("admin_password_reset_requests")
      .select("user_id,status")
      .eq("id", data.id)
      .maybeSingle();
    if (!req) throw new Error("Request not found");
    if (data.decision === "rejected") {
      await sb
        .from("admin_password_reset_requests")
        .update({ status: "rejected", approved_by: context.userId, approved_at: new Date().toISOString() })
        .eq("id", data.id);
      return { ok: true };
    }
    if (!data.new_password) throw new Error("New password required for approval");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error: adminErr } = await supabaseAdmin.auth.admin.updateUserById(req.user_id, { password: data.new_password });
    if (adminErr) throw new Error(adminErr.message);
    await sb
      .from("admin_password_reset_requests")
      .update({
        status: "completed",
        approved_by: context.userId,
        approved_at: new Date().toISOString(),
        completed_at: new Date().toISOString(),
      })
      .eq("id", data.id);
    return { ok: true };
  });
