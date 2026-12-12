(async () => {
  const slug = new URLSearchParams(location.search).get("s");
  const el = document.getElementById("article");
  const p = slug ? await Bene.getPage(slug).catch(() => null) : null;
  if (!p) { el.innerHTML = '<h1>Stránka nenalezena</h1><p><a href="index.html">Zpět na úvod</a></p>'; return; }
  document.title = `${p.title} – Obec Benetice`;
  const SECT = { urad: "Obecní úřad", obec: "O obci", zivot: "Život v obci", zs: "ZŠ Benetice" };
  document.getElementById("crumb").textContent = SECT[p.section] || "";
  const siblings = p.section ? await Bene.listPages(p.section) : [];
  const sub = siblings.length > 1
    ? `<details class="subnav-wrap"${matchMedia("(min-width:641px)").matches ? " open" : ""}><summary>${Bene.esc(SECT[p.section] || "Další stránky")}: další stránky</summary><ul class="subnav">${siblings.map((s) => `<li><a href="stranka.html?s=${s.slug}" class="${s.slug === p.slug ? "on" : ""}"${s.slug === p.slug ? ' aria-current="page"' : ""}>${Bene.esc(s.title)}</a></li>`).join("")}</ul></details>` : "";
  const body = Bene.clean(p.body);
  el.innerHTML = `${sub}<h1>${Bene.esc(p.title)}</h1>
    <div class="prose">${body.trim() ? body : '<p class="empty">Obsah této stránky se právě přenáší z původního webu.</p>'}</div>`;
})();
