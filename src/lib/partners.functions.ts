import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";

async function assertAdmin(ctx: { supabase: any; userId: string }) {
  const { data, error } = await ctx.supabase.rpc("has_role", { _user_id: ctx.userId, _role: "admin" });
  if (error || !data) throw new Error("Forbidden");
}

export const listActivePartners = createServerFn({ method: "GET" }).handler(async () => {
  const sb = createClient<Database>(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_PUBLISHABLE_KEY!,
    { auth: { storage: undefined, persistSession: false, autoRefreshToken: false } },
  );
  const { data } = await sb
    .from("partners")
    .select("id,name,logo_url,link_url,sort_order")
    .eq("active", true)
    .order("sort_order", { ascending: true });
  return data ?? [];
});

export const adminListPartners = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data } = await context.supabase.from("partners").select("*").order("sort_order", { ascending: true });
    return data ?? [];
  });

const partnerInput = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1).max(120),
  logo_url: z.string().url().nullish(),
  link_url: z.string().url().nullish(),
  sort_order: z.number().int().default(0),
  active: z.boolean().default(true),
});

export const adminSavePartner = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => partnerInput.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const payload: any = { ...data };
    if (data.id) {
      const { error } = await context.supabase.from("partners").update(payload).eq("id", data.id);
      if (error) throw new Error(error.message);
      return { ok: true };
    }
    delete payload.id;
    const { error } = await context.supabase.from("partners").insert(payload);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminDeletePartner = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("partners").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
