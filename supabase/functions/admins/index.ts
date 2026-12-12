// Správa správců webu (pozvat, odebrat, přejmenovat, resetovat 2FA).
// Volat smí jen přihlášený správce, který prošel druhým faktorem (aal2).
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const service = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

    // --- kdo volá ---
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: u, error: ue } = await service.auth.getUser(token);
    if (ue || !u?.user) return json({ error: "Nepřihlášen." }, 401);
    const claims = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    if (claims.aal !== "aal2") return json({ error: "Je potřeba ověření ve dvou krocích." }, 403);
    const { data: me } = await service.from("admins").select("user_id").eq("user_id", u.user.id).maybeSingle();
    if (!me) return json({ error: "Nemáš oprávnění správce." }, 403);

    const body = await req.json().catch(() => ({}));
    const act = body.action;

    if (act === "list") {
      const { data: rows } = await service.from("admins").select("user_id,name,created_at");
      const out = [];
      for (const r of rows || []) {
        const { data } = await service.auth.admin.getUserById(r.user_id);
        const f = data?.user?.factors || [];
        out.push({
          user_id: r.user_id, name: r.name, email: data?.user?.email,
          last_sign_in_at: data?.user?.last_sign_in_at, invited: !data?.user?.last_sign_in_at,
          mfa: f.filter((x: { status: string }) => x.status === "verified").length > 0,
          me: r.user_id === u.user.id,
        });
      }
      return json({ admins: out });
    }

    if (act === "invite") {
      const email = String(body.email || "").trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: "Neplatný e-mail." }, 400);
      let userId: string | undefined;
      const inv = await service.auth.admin.inviteUserByEmail(email, { redirectTo: body.redirectTo });
      if (inv.error) {
        // účet už existuje -> jen ho přidáme mezi správce
        const { data: list } = await service.auth.admin.listUsers({ perPage: 1000 });
        userId = list?.users.find((x) => x.email?.toLowerCase() === email)?.id;
        if (!userId) return json({ error: inv.error.message }, 400);
      } else userId = inv.data.user?.id;
      const { error } = await service.from("admins").upsert({ user_id: userId, name: body.name || null });
      if (error) return json({ error: error.message }, 400);
      return json({ ok: true });
    }

    if (act === "rename") {
      const { error } = await service.from("admins").update({ name: body.name || null }).eq("user_id", body.user_id);
      return error ? json({ error: error.message }, 400) : json({ ok: true });
    }

    if (act === "reset_mfa") {
      const { data } = await service.auth.admin.mfa.listFactors({ userId: body.user_id });
      for (const f of data?.factors || []) await service.auth.admin.mfa.deleteFactor({ userId: body.user_id, id: f.id });
      return json({ ok: true });
    }

    if (act === "remove") {
      if (body.user_id === u.user.id) return json({ error: "Sám sebe odebrat nemůžeš." }, 400);
      const { count } = await service.from("admins").select("user_id", { count: "exact", head: true });
      if ((count || 0) <= 1) return json({ error: "Musí zůstat aspoň jeden správce." }, 400);
      await service.from("admins").delete().eq("user_id", body.user_id);
      await service.auth.admin.deleteUser(body.user_id);
      return json({ ok: true });
    }

    return json({ error: "Neznámá akce." }, 400);
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});
