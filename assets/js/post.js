(async () => {
  const slug = new URLSearchParams(location.search).get("s");
  const el = document.getElementById("article");
  const p = slug ? await Bene.getPost(slug).catch(() => null) : null;
  if (!p) { el.innerHTML = '<h1>Příspěvek nenalezen</h1><p><a href="aktuality.html">Zpět na aktuality</a></p>'; return; }
  document.title = `${p.title} – Obec Benetice`;
  const cat = Bene.CATS[p.category] || "Aktuality";
  const c = document.getElementById("crumb-cat");
  c.textContent = cat; c.href = "aktuality.html" + (p.category !== "aktuality" ? "?k=" + p.category : "");
  const bodyHasCover = p.cover_url && p.body && p.body.includes(p.cover_url.split("/").pop());
  el.innerHTML = `
    <h1>${Bene.esc(p.title)}</h1>
    <p class="meta"><time datetime="${Bene.esc(p.published_at)}">${Bene.fmtDate(p.published_at)}</time> · ${Bene.esc(cat)}</p>
    ${p.cover_url && !bodyHasCover ? `<figure class="cover"><img src="${Bene.esc(Bene.media(p.cover_url))}" alt=""></figure>` : ""}
    <div class="prose">${Bene.clean(p.body) || `<p>${Bene.esc(p.excerpt || "")}</p>`}</div>
    <p style="margin-top:40px"><a href="${c.href}">← ${Bene.esc(cat)}</a></p>`;
})();
