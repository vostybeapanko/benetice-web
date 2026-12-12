(async () => {
  const el = document.getElementById("latest");
  try {
    const { items } = await Bene.listPosts({ perPage: 6 });
    el.innerHTML = items.length ? items.map(Bene.postItem).join("") : '<li class="empty">Zatím žádné aktuality.</li>';
  } catch (e) { el.innerHTML = '<li class="empty">Aktuality se nepodařilo načíst.</li>'; console.error(e); }
})();
