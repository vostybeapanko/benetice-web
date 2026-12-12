// Admin portál obce Benetice – Supabase Auth + povinné TOTP 2FA.
// Zápis do databáze hlídají RLS pravidla (vyžadují aal2), tohle UI je jen pohodlí navíc.
(function () {
  const C = window.BENE_CONFIG || {};
  const $view = document.getElementById("view");
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const show = (id) => { $view.innerHTML = ""; $view.appendChild(document.getElementById(id).content.cloneNode(true)); };
  const fail = (e) => { const el = $("#err"); if (el) el.textContent = czErr(e); console.error(e); };

  function czErr(e) {
    const m = (e && (e.message || e.error_description)) || String(e);
    if (/Invalid login credentials/i.test(m)) return "Špatný e-mail nebo heslo.";
    if (/invalid.*(totp|code)|Invalid TOTP/i.test(m)) return "Kód nesedí. Zkontroluj čas v telefonu a zkus nový kód.";
    if (/rate limit|too many/i.test(m)) return "Příliš mnoho pokusů, chvíli počkej.";
    if (/row-level security|permission/i.test(m)) return "Nemáš oprávnění (přihlas se znovu s kódem).";
    if (/duplicate key.*slug/i.test(m)) return "Příspěvek se stejnou adresou už existuje – uprav adresu (slug).";
    return m;
  }

  if (!C.supabaseUrl || !C.supabaseAnonKey) { show("t-noconfig"); return; }
  const sb = window.supabase.createClient(C.supabaseUrl, C.supabaseAnonKey, { auth: { persistSession: true, storageKey: "bene-admin" } });
  let recovering = /type=(recovery|invite)/.test(location.hash);  // pozvánka i obnova hesla -> nastavit heslo

  // ---------- odhlášení po 30 min nečinnosti ----------
  let idle;
  const resetIdle = () => { clearTimeout(idle); idle = setTimeout(() => logout("Odhlášeno kvůli nečinnosti."), 30 * 60 * 1000); };
  ["click", "keydown", "mousemove", "touchstart"].forEach((e) => document.addEventListener(e, resetIdle, { passive: true }));

  async function logout(msg) {
    await sb.auth.signOut();
    route();
    if (msg) setTimeout(() => { const e = $("#err"); if (e) e.textContent = msg; }, 50);
  }
  $("#logout").addEventListener("click", () => logout());

  sb.auth.onAuthStateChange((ev) => { if (ev === "PASSWORD_RECOVERY") { recovering = true; route(); } });

  // ---------- směrovač podle stavu přihlášení ----------
  async function route() {
    const { data: { session } } = await sb.auth.getSession();
    $("#logout").hidden = !session;
    $("#who").textContent = session ? session.user.email : "";
    if (!session) return loginView();

    const { data: aal } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aal.currentLevel !== "aal2") {
      return aal.nextLevel === "aal2" ? verifyView() : enrollView();
    }
    if (recovering) return resetView();
    const { data: isAdmin } = await sb.rpc("is_admin");
    if (!isAdmin) return show("t-denied");
    resetIdle();
    appView();
  }

  function loginView() {
    show("t-login");
    const f = $("#f-login");
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      f.querySelector("button").disabled = true;
      const { error } = await sb.auth.signInWithPassword({ email: f.email.value.trim(), password: f.password.value });
      f.querySelector("button").disabled = false;
      if (error) return fail(error);
      route();
    });
    $("#forgot").addEventListener("click", async (e) => {
      e.preventDefault();
      const email = f.email.value.trim();
      if (!email) return fail("Nejdřív vyplň e-mail.");
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.href.split("#")[0] });
      if (error) return fail(error);
      $("#err").textContent = "";
      $("#err").insertAdjacentHTML("afterend", '<p class="ok">Poslali jsme ti e-mail s odkazem na nové heslo.</p>');
    });
  }

  async function enrollView() {
    show("t-enroll");
    // smaž případné nedokončené pokusy
    const { data: lf } = await sb.auth.mfa.listFactors();
    for (const f of (lf?.all || []).filter((x) => x.status === "unverified")) await sb.auth.mfa.unenroll({ factorId: f.id });
    const { data, error } = await sb.auth.mfa.enroll({ factorType: "totp", friendlyName: "Telefon " + new Date().toISOString().slice(0, 10), issuer: "Benetice web" });
    if (error) return fail(error);
    $("#qr").innerHTML = `<img src="${data.totp.qr_code}" alt="QR kód pro ověřovací aplikaci">`;
    $("#secret").textContent = data.totp.secret;
    $("#f-enroll").addEventListener("submit", async (e) => {
      e.preventDefault();
      const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: data.id, code: e.target.code.value.trim() });
      if (error) return fail(error);
      route();
    });
  }

  async function verifyView() {
    show("t-verify");
    const { data } = await sb.auth.mfa.listFactors();
    const factor = data.totp[0];
    $("#f-verify").addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = e.target.querySelector("button"); btn.disabled = true;
      const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: factor.id, code: e.target.code.value.trim() });
      btn.disabled = false;
      if (error) { e.target.code.value = ""; return fail(error); }
      route();
    });
  }

  function resetView() {
    show("t-reset");
    $("#f-reset").addEventListener("submit", async (e) => {
      e.preventDefault();
      const { error } = await sb.auth.updateUser({ password: e.target.password.value });
      if (error) return fail(error);
      recovering = false;
      history.replaceState(null, "", location.pathname);
      route();
    });
  }

  // ---------- nahrávání souborů ----------
  const slugify = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);

  async function shrink(file) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 600 * 1024) return file;
    const img = await createImageBitmap(file);
    const k = Math.min(1, 2000 / Math.max(img.width, img.height));
    const c = Object.assign(document.createElement("canvas"), { width: Math.round(img.width * k), height: Math.round(img.height * k) });
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.85));
    return new File([blob], file.name.replace(/\.\w+$/, ".jpg"), { type: "image/jpeg" });
  }

  async function upload(file) {
    file = await shrink(file);
    const d = new Date(), ext = (file.name.match(/\.(\w+)$/) || [, "bin"])[1].toLowerCase();
    const base = slugify(file.name.replace(/\.\w+$/, "")) || "soubor";
    const path = `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${base}-${Date.now().toString(36)}.${ext}`;
    const { error } = await sb.storage.from("media").upload(path, file, { contentType: file.type, upsert: false });
    if (error) throw error;
    return sb.storage.from("media").getPublicUrl(path).data.publicUrl;
  }

  const pick = (accept) => new Promise((res) => {
    const i = Object.assign(document.createElement("input"), { type: "file", accept });
    i.onchange = () => res(i.files[0] || null); i.click();
  });

  function makeQuill(el, html) {
    const q = new Quill(el, {
      theme: "snow",
      modules: { toolbar: {
        container: [[{ header: [2, 3, false] }], ["bold", "italic", "underline"], [{ list: "ordered" }, { list: "bullet" }], ["link", "image", "file"], ["clean"]],
        handlers: {
          image: async () => {
            const f = await pick("image/*"); if (!f) return;
            try { const url = await upload(f); const r = q.getSelection(true); q.insertEmbed(r.index, "image", url, "user"); }
            catch (e) { alert("Nahrání selhalo: " + czErr(e)); }
          },
          file: async () => {
            const f = await pick(".pdf,.doc,.docx,.xls,.xlsx,.odt"); if (!f) return;
            try {
              const url = await upload(f); const r = q.getSelection(true);
              const label = f.name.replace(/\.\w+$/, "");
              q.insertText(r.index, label, "link", url, "user"); q.insertText(r.index + label.length, " ", "user");
            } catch (e) { alert("Nahrání selhalo: " + czErr(e)); }
          },
        },
      } },
    });
    const fb = el.previousElementSibling?.querySelector(".ql-file");
    if (fb) { fb.textContent = "PDF"; fb.title = "Vložit dokument (PDF, Word…)"; fb.style.width = "auto"; fb.style.fontWeight = "700"; }
    q.clipboard.dangerouslyPasteHTML(DOMPurify.sanitize(html || ""));
    return q;
  }

  // ---------- aplikace ----------
  const CATS = {
    aktuality: "Aktuality", "zs-novinky": "ZŠ novinky", "smutecni-oznameni": "Smuteční oznámení",
    "stripky-casu": "Střípky času", "tipy-na-vylet": "Tipy na výlet",
    "kronika-i-1924-1948": "Kronika I (1924–1948)", "kronika-ii-2006-soucasnost": "Kronika II (2006–současnost)",
  };
  const fmt = (iso) => iso ? new Date(iso).toLocaleDateString("cs-CZ") : "—";
  const toLocalInput = (iso) => { const d = iso ? new Date(iso) : new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };

  function appView() {
    show("t-app");
    const tabs = $("#tabs");
    tabs.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      tabs.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
      ({ posts: postsList, notices: noticesList, pages: pagesList, admins: adminsList, account: accountView })[b.dataset.tab]();
    });
    postsList();
  }
  const pane = () => $("#pane");
  // Archiv převzatý ze starého webu (data/seed.json). Úpravou se z archivní položky stane záznam v databázi.
  let archP = null;
  const archive = () => (archP ||= fetch("../data/seed.json").then((r) => r.json()));

  // --- aktuality ---
  async function postsList(q = "") {
    pane().innerHTML = `<div class="bar"><button class="btn" id="new">+ Nová aktualita</button><input type="search" id="q" placeholder="Hledat podle názvu" value="${esc(q)}"></div><div id="tbl" class="loading">Načítám…</div>`;
    $("#new").onclick = () => postEdit(null);
    $("#q").onchange = (e) => postsList(e.target.value.trim());
    const { data: db, error } = await sb.from("posts").select("id,slug,title,category,status,published_at").limit(5000);
    if (error) return ($("#tbl").textContent = czErr(error));
    const inDb = new Set(db.map((p) => p.slug));
    let data = [...db, ...(await archive()).posts.filter((p) => !inDb.has(p.slug)).map((p) => ({ ...p, id: "", arch: true }))];
    if (q) { const n = q.toLowerCase(); data = data.filter((p) => p.title.toLowerCase().includes(n)); }
    data.sort((a, b) => b.published_at.localeCompare(a.published_at));
    data = data.slice(0, 300);
    $("#tbl").outerHTML = `<table class="rows"><thead><tr><th>Název</th><th>Rubrika</th><th>Datum</th><th>Stav</th></tr></thead><tbody>${
      data.map((p) => `<tr class="click" data-id="${p.id}" data-slug="${esc(p.slug)}"><td>${esc(p.title)}${p.arch ? ' <span class="tag">archiv</span>' : ""}</td><td>${esc(CATS[p.category] || p.category)}</td><td>${fmt(p.published_at)}</td>
        <td><span class="tag ${p.status === "draft" ? "draft" : ""}">${p.status === "draft" ? "Koncept" : new Date(p.published_at) > new Date() ? "Naplánováno" : "Zveřejněno"}</span></td></tr>`).join("")
    }</tbody></table>`;
    pane().querySelectorAll("tr.click").forEach((tr) => (tr.onclick = () => postEdit(tr.dataset.id || null, tr.dataset.slug)));
  }

  async function postEdit(id, archSlug) {
    let p = { title: "", slug: "", category: "aktuality", status: "published", published_at: new Date().toISOString(), body: "", excerpt: "", cover_url: "" };
    if (id) { const { data } = await sb.from("posts").select("*").eq("id", id).single(); p = data; }
    else if (archSlug) { const a = (await archive()).posts.find((x) => x.slug === archSlug); if (a) p = { ...p, ...a }; }
    const isArch = async (slug) => (await archive()).posts.some((x) => x.slug === slug);
    pane().innerHTML = `
      <p><a href="#" id="back">← Zpět na seznam</a></p>
      <form class="editor" id="ed">
        <div>
          <label>Nadpis<input name="title" class="title-in" required value="${esc(p.title)}"></label>
          <label>Perex (krátký úvod do výpisu, nepovinné)<textarea name="excerpt" rows="2">${esc(p.excerpt)}</textarea></label>
          <div id="toolbar-holder"><div id="body"></div></div>
        </div>
        <div class="side">
          <div class="card">
            <label>Rubrika<select name="category">${Object.entries(CATS).map(([k, t]) => `<option value="${k}" ${k === p.category ? "selected" : ""}>${t}</option>`).join("")}</select></label>
            <label>Datum zveřejnění<input type="datetime-local" name="published_at" value="${toLocalInput(p.published_at)}"></label>
            <label>Stav<select name="status"><option value="published" ${p.status === "published" ? "selected" : ""}>Zveřejnit</option><option value="draft" ${p.status === "draft" ? "selected" : ""}>Koncept (neveřejné)</option></select></label>
            <label>Adresa (slug)<input name="slug" value="${esc(p.slug)}" placeholder="vytvoří se z nadpisu"></label>
            <label style="margin-bottom:4px">Titulní obrázek</label>
            <div class="cover-prev" id="cov">${p.cover_url ? `<img src="${esc(coverSrc(p.cover_url))}" alt="">` : "bez obrázku"}</div>
            <div class="actions"><button type="button" class="btn ghost" id="cov-up">Nahrát</button><button type="button" class="btn ghost" id="cov-rm">Odebrat</button></div>
          </div>
          <p class="err" id="err"></p>
          <div class="actions"><button class="btn" type="submit">Uložit</button>
            ${id || archSlug ? `<a class="btn ghost" target="_blank" href="../clanek.html?s=${encodeURIComponent(p.slug)}">Zobrazit</a><button type="button" class="btn danger" id="del">Smazat</button>` : ""}</div>
        </div>
      </form>`;
    $("#back").onclick = (e) => { e.preventDefault(); postsList(); };
    const quill = makeQuill($("#body"), p.body);
    let cover = p.cover_url || null;
    $("#cov-up").onclick = async () => {
      const f = await pick("image/*"); if (!f) return;
      $("#cov").textContent = "Nahrávám…";
      try { cover = await upload(f); $("#cov").innerHTML = `<img src="${esc(cover)}" alt="">`; } catch (e) { fail(e); $("#cov").textContent = "bez obrázku"; }
    };
    $("#cov-rm").onclick = () => { cover = null; $("#cov").textContent = "bez obrázku"; };
    const f = $("#ed");
    f.title.addEventListener("input", () => { if (!id) f.slug.placeholder = slugify(f.title.value) || "vytvoří se z nadpisu"; });
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = f.querySelector("button[type=submit]"); btn.disabled = true;
      const html = quill.root.innerHTML === "<p><br></p>" ? "" : quill.root.innerHTML;
      const row = {
        title: f.title.value.trim(),
        slug: slugify(f.slug.value || f.title.value),
        excerpt: f.excerpt.value.trim() || quill.getText().trim().slice(0, 220) || null,
        body: DOMPurify.sanitize(html),
        category: f.category.value,
        status: f.status.value,
        published_at: new Date(f.published_at.value).toISOString(),
        cover_url: cover,
      };
      const res = id ? await sb.from("posts").update(row).eq("id", id).select().single()
                     : await sb.from("posts").insert({ ...row, created_by: (await sb.auth.getUser()).data.user.id }).select().single();
      btn.disabled = false;
      if (res.error) return fail(res.error);
      $("#err").innerHTML = '<span class="ok">Uloženo.</span>';
      if (!id) postEdit(res.data.id);
    });
    if (id || archSlug) $("#del").onclick = async () => {
      if (!confirm(`Opravdu smazat „${p.title}“?`)) return;
      // Archivní příspěvek nejde fyzicky smazat (je v repu) – v databázi se uloží jako skrytý.
      let error;
      if (await isArch(p.slug)) ({ error } = await sb.from("posts").upsert({ slug: p.slug, title: p.title, category: p.category, published_at: p.published_at, status: "draft" }, { onConflict: "slug" }));
      else ({ error } = await sb.from("posts").delete().eq("id", id));
      if (error) return fail(error);
      postsList();
    };
  }
  const coverSrc = (u) => (/^https?:/.test(u) ? u : "../" + u);

  // --- úřední deska ---
  async function noticesList() {
    pane().innerHTML = `<div class="bar"><button class="btn" id="new">+ Vyvěsit dokument</button></div><div id="tbl" class="loading">Načítám…</div>`;
    $("#new").onclick = () => noticeEdit(null);
    const { data, error } = await sb.from("notices").select("*").order("posted_on", { ascending: false });
    if (error) return ($("#tbl").textContent = czErr(error));
    const today = new Date().toISOString().slice(0, 10);
    $("#tbl").outerHTML = data.length ? `<table class="rows"><thead><tr><th>Dokument</th><th>Vyvěšeno</th><th>Sejmutí</th><th></th></tr></thead><tbody>${
      data.map((n) => `<tr class="click" data-id="${n.id}"><td>${esc(n.title)}</td><td>${fmt(n.posted_on)}</td><td>${fmt(n.remove_on)}</td>
        <td>${n.remove_on && n.remove_on < today ? '<span class="tag">Sejmuto</span>' : '<span class="tag">Vyvěšeno</span>'}</td></tr>`).join("")
    }</tbody></table>` : '<p class="card">Na desce zatím nic není.</p>';
    pane().querySelectorAll("tr.click").forEach((tr) => (tr.onclick = () => noticeEdit(tr.dataset.id)));
  }

  async function noticeEdit(id) {
    let n = { title: "", file_url: "", posted_on: new Date().toISOString().slice(0, 10), remove_on: "" };
    if (id) { const { data } = await sb.from("notices").select("*").eq("id", id).single(); n = data; }
    pane().innerHTML = `
      <p><a href="#" id="back">← Zpět na úřední desku</a></p>
      <form class="card" id="ed" style="max-width:640px">
        <label>Název dokumentu<input name="title" required value="${esc(n.title)}"></label>
        <label>Soubor<span class="small" id="fname" style="display:block;margin:6px 0">${n.file_url ? `<a href="${esc(n.file_url)}" target="_blank">${esc(decodeURIComponent(n.file_url.split("/").pop()))}</a>` : "zatím nenahrán"}</span></label>
        <div class="actions" style="margin-bottom:16px"><button type="button" class="btn ghost" id="up">Nahrát soubor</button></div>
        <label>Vyvěšeno dne<input type="date" name="posted_on" required value="${esc(n.posted_on)}"></label>
        <label>Sejmout dne (nepovinné)<input type="date" name="remove_on" value="${esc(n.remove_on || "")}"></label>
        <p class="err" id="err"></p>
        <div class="actions"><button class="btn" type="submit">Uložit</button>${id ? '<button type="button" class="btn danger" id="del">Smazat</button>' : ""}</div>
      </form>`;
    $("#back").onclick = (e) => { e.preventDefault(); noticesList(); };
    let url = n.file_url || null;
    $("#up").onclick = async () => {
      const f = await pick(".pdf,.doc,.docx,.xls,.xlsx,.odt,image/*"); if (!f) return;
      $("#fname").textContent = "Nahrávám…";
      try { url = await upload(f); $("#fname").innerHTML = `<a href="${esc(url)}" target="_blank">${esc(f.name)}</a>`; if (!$("#ed").title.value) $("#ed").title.value = f.name.replace(/\.\w+$/, ""); }
      catch (e) { fail(e); }
    };
    $("#ed").addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = e.target;
      const row = { title: f.title.value.trim(), file_url: url, posted_on: f.posted_on.value, remove_on: f.remove_on.value || null };
      const res = id ? await sb.from("notices").update(row).eq("id", id) : await sb.from("notices").insert(row);
      if (res.error) return fail(res.error);
      noticesList();
    });
    if (id) $("#del").onclick = async () => {
      if (!confirm("Smazat dokument z úřední desky?")) return;
      const { error } = await sb.from("notices").delete().eq("id", id);
      if (error) return fail(error);
      noticesList();
    };
  }

  // --- stránky ---
  const SECT = { urad: "Obecní úřad", obec: "O obci", zivot: "Život v obci", zs: "ZŠ Benetice" };
  async function pagesList() {
    pane().innerHTML = `<div id="tbl" class="loading">Načítám…</div>`;
    const { data: db, error } = await sb.from("pages").select("slug,title,section,sort,updated_at");
    if (error) return ($("#tbl").textContent = czErr(error));
    const m = new Map((await archive()).pages.map((p) => [p.slug, { ...p, updated_at: null }]));
    db.forEach((p) => m.set(p.slug, p));
    const data = [...m.values()].sort((a, b) => a.sort - b.sort);
    $("#tbl").outerHTML = `<table class="rows"><thead><tr><th>Stránka</th><th>Sekce</th><th>Upraveno</th></tr></thead><tbody>${
      data.map((p) => `<tr class="click" data-slug="${esc(p.slug)}"><td>${esc(p.title)}</td><td>${esc(SECT[p.section] || "")}</td><td>${fmt(p.updated_at)}</td></tr>`).join("")
    }</tbody></table>`;
    pane().querySelectorAll("tr.click").forEach((tr) => (tr.onclick = () => pageEdit(tr.dataset.slug)));
  }

  async function pageEdit(slug) {
    let { data: p } = await sb.from("pages").select("*").eq("slug", slug).maybeSingle();
    if (!p) p = (await archive()).pages.find((x) => x.slug === slug);
    pane().innerHTML = `
      <p><a href="#" id="back">← Zpět na stránky</a></p>
      <form id="ed">
        <label>Nadpis<input name="title" class="title-in" required value="${esc(p.title)}"></label>
        <div><div id="body"></div></div>
        <p class="err" id="err"></p>
        <div class="actions"><button class="btn" type="submit">Uložit</button><a class="btn ghost" target="_blank" href="../stranka.html?s=${encodeURIComponent(slug)}">Zobrazit</a></div>
      </form>`;
    $("#back").onclick = (e) => { e.preventDefault(); pagesList(); };
    // Tabulky a vložené mapy/iframy by vizuální editor rozbil -> u takových stránek upravujeme HTML přímo.
    const raw = /<(table|iframe)/i.test(p.body || "");
    let quill = null;
    if (raw) {
      $("#body").outerHTML = `<p class="small">Stránka obsahuje tabulku nebo vloženou mapu, proto se upravuje jako HTML.</p><textarea id="raw" rows="22" style="font:14px/1.5 ui-monospace,monospace">${esc(p.body)}</textarea>`;
    } else quill = makeQuill($("#body"), p.body);
    $("#ed").addEventListener("submit", async (e) => {
      e.preventDefault();
      const html = raw ? $("#raw").value : quill.root.innerHTML === "<p><br></p>" ? "" : quill.root.innerHTML;
      const { error } = await sb.from("pages").upsert({ slug, section: p.section, sort: p.sort, legacy_url: p.legacy_url || null, title: e.target.title.value.trim(), body: DOMPurify.sanitize(html, { ADD_TAGS: ["iframe"], ADD_ATTR: ["allowfullscreen", "frameborder", "target"] }) }, { onConflict: "slug" });
      if (error) return fail(error);
      $("#err").innerHTML = '<span class="ok">Uloženo.</span>';
    });
  }

  // --- správci (přes Edge Function "admins", běží se servisním klíčem na serveru) ---
  async function adminsApi(body) {
    const { data, error } = await sb.functions.invoke("admins", { body });
    if (error) {
      let msg = error.message;
      try { msg = (await error.context.json()).error || msg; } catch (_) {}
      throw new Error(msg);
    }
    return data;
  }

  async function adminsList() {
    pane().innerHTML = `
      <form class="card" id="inv" style="margin-bottom:20px">
        <h2 style="font-size:22px">Pozvat správce</h2>
        <div class="bar" style="margin:0"><input name="name" placeholder="Jméno (např. Starostka)" style="max-width:220px"><input name="email" type="email" required placeholder="e-mail" style="max-width:280px"><button class="btn" type="submit">Poslat pozvánku</button></div>
        <p class="small" style="margin:8px 0 0">Na e-mail přijde odkaz, kde si nastaví heslo a pak ověření ve dvou krocích.</p>
        <p class="err" id="err"></p>
      </form>
      <div id="tbl" class="loading">Načítám…</div>`;
    $("#inv").addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = e.target, btn = f.querySelector("button"); btn.disabled = true;
      try { await adminsApi({ action: "invite", email: f.email.value, name: f.name.value.trim(), redirectTo: location.href.split("#")[0] }); f.reset(); $("#err").innerHTML = '<span class="ok">Pozvánka odeslána.</span>'; adminsList(); }
      catch (er) { fail(er); }
      btn.disabled = false;
    });
    let list;
    try { list = (await adminsApi({ action: "list" })).admins; } catch (er) { $("#tbl").textContent = czErr(er); return; }
    $("#tbl").outerHTML = `<table class="rows"><thead><tr><th>Jméno</th><th>E-mail</th><th>Stav</th><th></th></tr></thead><tbody>${
      list.map((a) => `<tr data-id="${esc(a.user_id)}"><td>${esc(a.name || "—")}${a.me ? ' <span class="tag">ty</span>' : ""}</td><td>${esc(a.email)}</td>
        <td>${a.invited ? '<span class="tag draft">Pozván</span>' : a.mfa ? '<span class="tag">2FA aktivní</span>' : '<span class="tag draft">Bez 2FA</span>'}</td>
        <td style="text-align:right;white-space:nowrap"><button class="btn ghost" data-a="rename">Přejmenovat</button> <button class="btn ghost" data-a="reset_mfa">Reset 2FA</button>${a.me ? "" : ' <button class="btn danger" data-a="remove">Odebrat</button>'}</td></tr>`).join("")
    }</tbody></table>`;
    pane().querySelectorAll("button[data-a]").forEach((b) => (b.onclick = async () => {
      const id = b.closest("tr").dataset.id, a = b.dataset.a;
      try {
        if (a === "rename") { const n = prompt("Nové jméno:"); if (n === null) return; await adminsApi({ action: "rename", user_id: id, name: n }); }
        if (a === "reset_mfa" && confirm("Zrušit ověření ve dvou krocích? Při dalším přihlášení si ho správce nastaví znovu (např. nový telefon).")) await adminsApi({ action: "reset_mfa", user_id: id });
        if (a === "remove" && confirm("Opravdu odebrat tohoto správce? Jeho účet bude smazán.")) await adminsApi({ action: "remove", user_id: id });
        adminsList();
      } catch (er) { alert(czErr(er)); }
    }));
  }

  // --- můj účet: změna hesla ---
  function accountView() {
    pane().innerHTML = `
      <form class="card" id="pw" style="max-width:440px">
        <h2 style="font-size:22px">Změna hesla</h2>
        <label>Nové heslo (min. 10 znaků)<input type="password" name="password" minlength="10" autocomplete="new-password" required></label>
        <label>Nové heslo znovu<input type="password" name="password2" minlength="10" autocomplete="new-password" required></label>
        <p class="err" id="err"></p>
        <button class="btn" type="submit">Změnit heslo</button>
        <p class="small" style="margin-top:16px">Nový telefon pro ověřovací kódy: požádej jiného správce o „Reset 2FA“ v záložce Správci, při dalším přihlášení naskenuješ nový QR kód.</p>
      </form>`;
    $("#pw").addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = e.target;
      if (f.password.value !== f.password2.value) return fail("Hesla se neshodují.");
      const { error } = await sb.auth.updateUser({ password: f.password.value });
      if (error) return fail(error);
      f.reset(); $("#err").innerHTML = '<span class="ok">Heslo změněno.</span>';
    });
  }

  route();
})();
