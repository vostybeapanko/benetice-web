// Jednorázový import obsahu ze starého WordPressu (benetice.net) do nového webu.
// Spouští se NA STRÁNCE benetice.net (kvůli přístupu k nahraným souborům) – správce se přihlásí
// svým účtem (heslo + kód z aplikace), takže zápis jde přes běžná oprávnění správce.
(async function () {
  const SB_URL = "https://cgebrcjtgyusurybuncq.supabase.co";
  const SB_KEY = "sb_publishable_mZz7xrXyPfgKaGW3fwnMZg_S7jJ8dvi";
  const SITE = location.origin;

  // stránky starého webu -> stránky nového webu
  const PAGES = {
    "/urad-a-samosprava/": "urad-a-samosprava", "/urad-a-samosprava/uredni-deska/": "uredni-deska",
    "/urad-a-samosprava/zastupitelstvo-obce/": "zastupitelstvo-obce", "/urad-a-samosprava/zasedani-zo/": "zasedani-zo",
    "/urad-a-samosprava/vyhlasky-a-narizeni/": "vyhlasky-a-narizeni", "/urad-a-samosprava/rozpocet_obce/": "rozpocet-obce",
    "/urad-a-samosprava/rozpocet-zs/": "rozpocet-zs", "/urad-a-samosprava/uzemni-plan-obce/": "uzemni-plan-obce",
    "/urad-a-samosprava/kontakty/": "kontakty", "/urad-a-samosprava/krizove-rizeni/": "krizove-rizeni",
    "/urad-a-samosprava/gdpr/": "gdpr", "/profil-zadavatele-a-verejne-zakazky/": "profil-zadavatele",
    "/povinne-zverejnovane-informace/": "povinne-zverejnovane-informace", "/jednaci-rad-obce/": "jednaci-rad-obce",
    "/o-obci/": "o-obci", "/zivot-v-obci/": "zivot-v-obci", "/zivot-v-obci/hasici-benetice/": "hasici-benetice",
    "/zivot-v-obci/knihovna/": "knihovna", "/zivot-v-obci/kostel-sv-marka/": "kostel-sv-marka",
    "/zivot-v-obci/kostel-sv-marka/rozpis-uklid/": "rozpis-uklid", "/zivot-v-obci/zpravodaj-obce-benetice/": "zpravodaj-obce",
    "/kronika-obce-benetice/": "kronika-obce", "/zs-benetice/": "zs-benetice", "/zs-benetice/zakladni-informace/": "zs-zakladni-informace",
  };
  // stránky, které už mají nový text (zákonné náležitosti) – obsah ze starého webu se připojí pod něj
  const KEEP = new Set(["povinne-zverejnovane-informace", "gdpr", "rozpocet-obce", "vyhlasky-a-narizeni", "profil-zadavatele", "kontakty", "uredni-deska", "o-obci"]);

  // ---------- UI ----------
  const box = document.createElement("div");
  box.style.cssText = "position:fixed;inset:20px auto auto 20px;z-index:2147483647;width:420px;background:#fff;color:#111;border:2px solid #34307a;padding:20px;font:15px/1.5 system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.25)";
  document.body.appendChild(box);
  const ui = (html) => (box.innerHTML = `<h2 style="margin:0 0 12px;font-size:19px;color:#34307a">Import ze starého webu</h2>` + html);
  const inp = "display:block;width:100%;padding:9px;margin:4px 0 10px;font:16px system-ui;border:1px solid #bbb;border-radius:4px;box-sizing:border-box";
  const btn = "background:#34307a;color:#fff;border:0;padding:10px 16px;font:600 15px system-ui;border-radius:4px;cursor:pointer";
  const ask = (html) => new Promise((res) => { ui(html); box.querySelector("form").onsubmit = (e) => { e.preventDefault(); res(Object.fromEntries(new FormData(e.target))); }; });
  const log = (t) => { const p = box.querySelector("#log"); if (p) p.textContent = t; };

  // ---------- Supabase ----------
  if (!window.supabase) await new Promise((r, j) => { const s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.js"; s.onload = r; s.onerror = j; document.head.appendChild(s); });
  const sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: false } });

  let err = "";
  for (;;) {
    const f = await ask(`<p style="margin:0 0 10px">Přihlas se svým účtem správce nového webu.</p>
      <form><label>E-mail<input name="email" type="email" required style="${inp}"></label>
      <label>Heslo<input name="password" type="password" required style="${inp}"></label>
      <p style="color:#a3221b;margin:0 0 8px">${err}</p><button style="${btn}">Pokračovat</button></form>`);
    const { error } = await sb.auth.signInWithPassword({ email: f.email, password: f.password });
    if (!error) break;
    err = "Špatný e-mail nebo heslo.";
  }
  const { data: lf } = await sb.auth.mfa.listFactors();
  const factor = lf.totp[0];
  if (!factor) { ui("<p>Účet ještě nemá nastavené ověření ve dvou krocích. Nejdřív se přihlas v adminu nového webu a nastav ho.</p>"); return; }
  err = "";
  for (;;) {
    const f = await ask(`<form><label>Kód z ověřovací aplikace<input name="code" inputmode="numeric" maxlength="6" required style="${inp};font-size:24px;letter-spacing:.3em;text-align:center"></label>
      <p style="color:#a3221b;margin:0 0 8px">${err}</p><button style="${btn}">Ověřit a spustit import</button></form>`);
    const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: factor.id, code: f.code.trim() });
    if (!error) break;
    err = "Kód nesedí, zkus nový.";
  }

  ui(`<p id="log">Načítám data…</p><progress id="pr" style="width:100%"></progress>`);
  const pr = box.querySelector("#pr");

  // ---------- data z WordPressu ----------
  async function all(ep) {
    let a = [], p = 1;
    for (;;) {
      const r = await fetch(`${SITE}/wp-json/wp/v2/${ep}?per_page=100&page=${p}`);
      a = a.concat(await r.json());
      if (p >= +r.headers.get("X-WP-TotalPages")) return a;
      p++;
    }
  }
  const [cats, posts, pages, media] = await Promise.all(["categories", "posts", "pages", "media"].map(all));
  const catSlug = Object.fromEntries(cats.map((c) => [c.id, c.slug]));

  // ---------- soubory -> Supabase Storage ----------
  const urlMap = {}; // relativní cesta v uploads -> nová veřejná URL
  const relOf = (u) => decodeURIComponent(new URL(u, SITE).pathname.split("/wp-content/uploads/")[1] || "");
  const safe = (rel) => rel.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9/._-]+/g, "-");
  async function shrink(blob, type) {
    if (!/^image\/(jpeg|png)$/.test(type) || blob.size < 450 * 1024) return [blob, type];
    const im = await createImageBitmap(blob);
    const k = Math.min(1, 2000 / Math.max(im.width, im.height));
    const c = Object.assign(document.createElement("canvas"), { width: Math.round(im.width * k), height: Math.round(im.height * k) });
    c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
    return [await new Promise((r) => c.toBlob(r, "image/jpeg", 0.84)), "image/jpeg"];
  }
  let done = 0, failed = [];
  pr.max = media.length;
  const queue = media.filter((m) => m.source_url);
  async function worker() {
    for (let m; (m = queue.shift());) {
      const rel = relOf(m.source_url);
      try {
        const r = await fetch(m.source_url.replace(/^http:/, "https:"));
        if (!r.ok) throw new Error(r.status);
        let [blob, type] = await shrink(await r.blob(), m.mime_type);
        let path = "wp/" + safe(rel);
        if (type === "image/jpeg" && !/\.jpe?g$/i.test(path)) path = path.replace(/\.\w+$/, ".jpg");
        const { error } = await sb.storage.from("media").upload(path, blob, { contentType: type, upsert: true });
        if (error) throw error;
        urlMap[rel] = sb.storage.from("media").getPublicUrl(path).data.publicUrl;
      } catch (e) { failed.push(rel + " (" + (e.message || e) + ")"); }
      pr.value = ++done; log(`Soubory: ${done} / ${media.length}`);
    }
  }
  await Promise.all([worker(), worker(), worker(), worker()]);

  // ---------- přepis odkazů v textech ----------
  const UP = /(?:https?:)?\/\/(?:www\.)?benetice\.net\/wp-content\/uploads\/([^"'\s)<>]+)/g;
  const mapUp = (rel) => {
    rel = decodeURIComponent(rel);
    return urlMap[rel] || urlMap[rel.replace(/-\d+x\d+(\.\w+)$/, "$1")] || null;
  };
  const fix = (h) => (h || "")
    .replace(UP, (all, rel) => mapUp(rel) || all)
    .replace(/\s(srcset|sizes)="[^"]*"/g, "")
    .replace(/https?:\/\/(?:www\.)?benetice\.net(\/[^"'\s<>#?]*)/g, (all, path) => {
      const p = path.replace(/\/?$/, "/");
      let m;
      if (PAGES[p]) return "stranka.html?s=" + PAGES[p];
      if ((m = p.match(/^\/\d{4}\/\d{2}\/([^/]+)\/$/))) return "clanek.html?s=" + m[1];
      if ((m = p.match(/^\/category\/([^/]+)\/$/))) return "aktuality.html?k=" + m[1];
      return all;
    }).trim();
  const text = (h) => { const d = document.createElement("div"); d.innerHTML = h || ""; return d.textContent.replace(/\s+/g, " ").replace("[…]", "…").trim(); };
  const mediaUrl = Object.fromEntries(media.map((m) => [m.id, m.source_url]));

  // ---------- příspěvky ----------
  log("Ukládám příspěvky…");
  const rows = posts.map((p) => {
    const cs = (p.categories || []).map((c) => catSlug[c] || "aktuality");
    const cover = mediaUrl[p.featured_media] ? mapUp(relOf(mediaUrl[p.featured_media])) : null;
    return {
      slug: p.slug, title: text(p.title.rendered), excerpt: text(p.excerpt.rendered).slice(0, 300) || null,
      body: fix(p.content.rendered), category: cs.find((c) => c !== "aktuality") || cs[0] || "aktuality",
      cover_url: cover, published_at: p.date_gmt + "Z", legacy_url: p.link, status: "published",
    };
  });
  for (let i = 0; i < rows.length; i += 50) {
    const { error } = await sb.from("posts").upsert(rows.slice(i, i + 50), { onConflict: "slug" });
    if (error) failed.push("příspěvky: " + error.message);
  }

  // ---------- stránky ----------
  log("Ukládám stránky…");
  const arch = await fetch("https://vostybeapanko.github.io/benetice-web/data/seed.json").then((r) => r.json()).catch(() => ({ pages: [] }));
  const archPage = Object.fromEntries(arch.pages.map((p) => [p.slug, p]));
  let sort = 100;
  for (const p of pages) {
    const path = new URL(p.link).pathname.replace(/\/?$/, "/");
    const slug = PAGES[path] || p.slug;
    const base = archPage[slug];
    let body = fix(p.content.rendered);
    if (base && KEEP.has(slug) && base.body) {
      body = base.body.replace(/<p><mark class="todo">[\s\S]*?<\/mark><\/p>/g, "") + (body ? `\n<h2>Z původního webu</h2>\n${body}` : "");
    }
    const section = base?.section || (path.startsWith("/urad") ? "urad" : path.startsWith("/zivot") ? "zivot" : path.startsWith("/zs") ? "zs" : "obec");
    const { error } = await sb.from("pages").upsert({
      slug, title: base?.title || text(p.title.rendered), body, section,
      sort: base?.sort ?? sort++, legacy_url: p.link,
    }, { onConflict: "slug" });
    if (error) failed.push("stránka " + slug + ": " + error.message);
  }

  await sb.auth.signOut();
  ui(`<p><b>Hotovo.</b> Soubory: ${done - failed.filter((f) => !f.includes(":")).length} / ${media.length}, příspěvky: ${rows.length}, stránky: ${pages.length}.</p>
    ${failed.length ? `<details><summary>Problémy (${failed.length})</summary><pre style="white-space:pre-wrap;font-size:12px;max-height:200px;overflow:auto">${failed.map((f) => f.replace(/</g, "&lt;")).join("\n")}</pre></details>` : ""}
    <p><a href="https://vostybeapanko.github.io/benetice-web/" style="color:#34307a">Otevřít nový web</a></p>`);
  window.BENE_IMPORT = { done, failed, posts: rows.length, pages: pages.length };
})();
