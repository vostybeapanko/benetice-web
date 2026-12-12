// Datová vrstva: Supabase, nebo data/seed.json jako záloha / náhled.
(function () {
  const C = window.BENE_CONFIG || {};
  const live = !!(C.supabaseUrl && C.supabaseAnonKey && window.supabase);
  const sb = live ? window.supabase.createClient(C.supabaseUrl, C.supabaseAnonKey) : null;

  let seedP = null;
  const seed = () => (seedP ||= fetch(rootPath("data/seed.json")).then((r) => r.json()));

  function rootPath(p) {
    const base = document.querySelector('meta[name="bene-root"]')?.content || "";
    return base + p;
  }

  const CATS = {
    aktuality: "Aktuality",
    "zs-novinky": "ZŠ novinky",
    "smutecni-oznameni": "Smuteční oznámení",
    "stripky-casu": "Střípky času",
    "tipy-na-vylet": "Tipy na výlet",
    "kronika-i-1924-1948": "Kronika I (1924–1948)",
    "kronika-ii-2006-soucasnost": "Kronika II (2006–současnost)",
  };

  async function listPosts({ category = null, page = 1, perPage = C.perPage || 10, q = "" } = {}) {
    const from = (page - 1) * perPage;
    if (sb) {
      let r = sb.from("posts")
        .select("slug,title,excerpt,category,cover_url,published_at", { count: "exact" })
        .eq("status", "published")
        .lte("published_at", new Date().toISOString())
        .order("published_at", { ascending: false })
        .range(from, from + perPage - 1);
      if (category) r = r.eq("category", category);
      if (q) r = r.ilike("title", `%${q}%`);
      const { data, count, error } = await r;
      if (error) throw error;
      return { items: data, total: count };
    }
    const d = await seed();
    let all = d.posts.filter((p) => p.status === "published");
    if (category) all = all.filter((p) => p.category === category);
    if (q) all = all.filter((p) => p.title.toLowerCase().includes(q.toLowerCase()));
    all.sort((a, b) => b.published_at.localeCompare(a.published_at));
    return { items: all.slice(from, from + perPage), total: all.length };
  }

  async function getPost(slug) {
    if (sb) {
      const { data, error } = await sb.from("posts").select("*").eq("slug", slug).maybeSingle();
      if (error) throw error;
      return data;
    }
    return (await seed()).posts.find((p) => p.slug === slug) || null;
  }

  async function getPage(slug) {
    if (sb) {
      const { data, error } = await sb.from("pages").select("*").eq("slug", slug).maybeSingle();
      if (error) throw error;
      return data;
    }
    return (await seed()).pages.find((p) => p.slug === slug) || null;
  }

  async function listPages(section) {
    if (sb) {
      const { data } = await sb.from("pages").select("slug,title,section,sort").eq("section", section).order("sort");
      return data || [];
    }
    return (await seed()).pages.filter((p) => p.section === section).sort((a, b) => a.sort - b.sort);
  }

  async function listNotices() {
    const today = new Date().toISOString().slice(0, 10);
    if (sb) {
      const { data } = await sb.from("notices").select("*").order("posted_on", { ascending: false });
      return (data || []).filter((n) => !n.remove_on || n.remove_on >= today);
    }
    return ((await seed()).notices || []).filter((n) => !n.remove_on || n.remove_on >= today);
  }

  // pomocníci pro výpis
  const MONTHS = ["ledna", "února", "března", "dubna", "května", "června", "července", "srpna", "září", "října", "listopadu", "prosince"];
  const fmtDate = (iso) => { const d = new Date(iso); return `${d.getDate()}. ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
  const fmtShort = (iso) => { const d = new Date(iso); return `${d.getDate()}. ${d.getMonth() + 1}. ${d.getFullYear()}`; };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clean = (html) => (window.DOMPurify ? window.DOMPurify.sanitize(html || "", { ADD_TAGS: ["iframe"], ADD_ATTR: ["target", "allowfullscreen", "frameborder"] }) : esc(html));
  const media = (u) => (!u ? "" : /^https?:|^\//.test(u) ? u : rootPath(u));

  function postItem(p) {
    const d = new Date(p.published_at);
    return `<li class="post">
      <time datetime="${esc(p.published_at)}"><b>${d.getDate()}. ${d.getMonth() + 1}.</b>${d.getFullYear()}</time>
      <div>
        ${p.category !== "aktuality" ? `<span class="cat">${esc(CATS[p.category] || p.category)}</span>` : ""}
        <h3><a href="${rootPath("clanek.html?s=" + encodeURIComponent(p.slug))}">${esc(p.title)}</a></h3>
        ${p.excerpt ? `<p>${esc(p.excerpt)}</p>` : ""}
      </div>
      <a class="thumb" href="${rootPath("clanek.html?s=" + encodeURIComponent(p.slug))}" tabindex="-1" aria-hidden="true">${p.cover_url ? `<img src="${esc(media(p.cover_url))}" alt="" loading="lazy">` : ""}</a>
    </li>`;
  }

  window.Bene = { live, sb, CATS, listPosts, getPost, getPage, listPages, listNotices, fmtDate, fmtShort, esc, clean, media, postItem, rootPath };
})();
