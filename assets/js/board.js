(async () => {
  const el = document.getElementById("board");
  const items = await Bene.listNotices().catch(() => []);
  el.innerHTML = items.length ? `<table class="board"><thead><tr><th>Dokument</th><th>Vyvěšeno</th><th>Sejmutí</th></tr></thead><tbody>${
    items.map((n) => `<tr><td>${n.file_url ? `<a href="${Bene.esc(Bene.media(n.file_url))}" target="_blank" rel="noopener">${Bene.esc(n.title)}</a>` : Bene.esc(n.title)}</td>
      <td>${Bene.fmtShort(n.posted_on)}</td><td>${n.remove_on ? Bene.fmtShort(n.remove_on) : "—"}</td></tr>`).join("")
  }</tbody></table>` : "";
  // doplňkový text stránky "uredni-deska" (např. starší dokumenty převzaté z původního webu)
  const p = await Bene.getPage("uredni-deska").catch(() => null);
  const body = p && Bene.clean(p.body);
  document.getElementById("board-text").innerHTML = body && body.trim() ? body : "";
  if (!items.length && !(body && body.trim())) el.innerHTML = '<p class="empty">Na úřední desce teď nejsou žádné dokumenty.</p>';
})();
