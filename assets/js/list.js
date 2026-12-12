(async () => {
  const P = new URLSearchParams(location.search);
  const k = P.get("k"), page = Math.max(1, +P.get("p") || 1), q = P.get("q") || "";
  const per = Bene_per();
  function Bene_per() { return (window.BENE_CONFIG && BENE_CONFIG.perPage) || 10; }
  const title = k ? (Bene.CATS[k] || k) : "Aktuality";
  document.title = `${title} – Obec Benetice`;
  document.getElementById("h1").textContent = q ? `Hledání: ${q}` : title;
  document.getElementById("crumb").textContent = title;

  const f = document.getElementById("filters");
  f.innerHTML = [["", "Vše"], ...Object.entries(Bene.CATS)]
    .map(([key, t]) => `<a href="aktuality.html${key ? "?k=" + key : ""}" class="${(k || "") === key ? "on" : ""}">${t}</a>`).join("");

  const s = document.getElementById("search");
  s.q.value = q;
  s.addEventListener("submit", (e) => { e.preventDefault(); location.search = "?q=" + encodeURIComponent(s.q.value.trim()); });

  const list = document.getElementById("list");
  try {
    const { items, total } = await Bene.listPosts({ category: k, page, perPage: per, q });
    list.innerHTML = items.length ? items.map(Bene.postItem).join("") : '<li class="empty">Nic jsme nenašli.</li>';
    const pages = Math.ceil(total / per);
    if (pages > 1) {
      const link = (n) => { const u = new URLSearchParams(location.search); u.set("p", n); return "?" + u; };
      let h = "";
      if (page > 1) h += `<a href="${link(page - 1)}">Předchozí</a>`;
      for (let n = 1; n <= pages; n++) {
        if (n === 1 || n === pages || Math.abs(n - page) <= 2) h += n === page ? `<span class="cur">${n}</span>` : `<a href="${link(n)}">${n}</a>`;
        else if (Math.abs(n - page) === 3) h += "<span>…</span>";
      }
      if (page < pages) h += `<a href="${link(page + 1)}">Další</a>`;
      document.getElementById("pager").innerHTML = h;
    }
  } catch (e) { list.innerHTML = '<li class="empty">Aktuality se nepodařilo načíst.</li>'; console.error(e); }
})();
