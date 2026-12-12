// Společná hlavička a patička pro všechny veřejné stránky.
(function () {
  // Odkaz z e-mailu (pozvánka, obnova hesla) může dorazit na úvod – předáme ho do adminu.
  if (/type=(invite|recovery|magiclink|signup)/.test(location.hash)) {
    location.replace(Bene.rootPath("admin/") + location.hash);
    return;
  }
  const R = (p) => Bene.rootPath(p);
  const page = (s) => R("stranka.html?s=" + s);
  const cat = (c) => R("aktuality.html?k=" + c);

  const NAV = [
    { t: "Obecní úřad", sub: [
      ["Úřední deska", R("uredni-deska.html")],
      ["Zastupitelstvo obce", page("zastupitelstvo-obce")],
      ["Zasedání ZO", page("zasedani-zo")],
      ["Vyhlášky a nařízení", page("vyhlasky-a-narizeni")],
      ["Rozpočet obce", page("rozpocet-obce")],
      ["Rozpočet ZŠ Benetice", page("rozpocet-zs")],
      ["Územní plán obce", page("uzemni-plan-obce")],
      ["Krizové řízení a ochrana obyvatelstva", page("krizove-rizeni")],
      ["Profil zadavatele a veřejné zakázky", page("profil-zadavatele")],
      ["Povinně zveřejňované informace", page("povinne-zverejnovane-informace")],
      ["Jednací řád obce", page("jednaci-rad-obce")],
      ["Ochrana osobních údajů (GDPR)", page("gdpr")],
      ["Prohlášení o přístupnosti", page("prohlaseni-o-pristupnosti")],
    ]},
    { t: "Aktuality", href: R("aktuality.html") },
    { t: "Život v obci", sub: [
      ["O obci", page("o-obci")],
      ["Hasiči Benetice", page("hasici-benetice")],
      ["Knihovna", page("knihovna")],
      ["Kostel sv. Marka a fara", page("kostel-sv-marka")],
      ["Rozpis úklidu kostela", page("rozpis-uklid")],
      ["Zpravodaj obce", page("zpravodaj-obce")],
      ["Tipy na výlet", cat("tipy-na-vylet")],
      ["Smuteční oznámení", cat("smutecni-oznameni")],
    ]},
    { t: "Kronika", sub: [
      ["Kronika I (1924–1948)", cat("kronika-i-1924-1948")],
      ["Kronika II (2006–současnost)", cat("kronika-ii-2006-soucasnost")],
      ["Střípky času", cat("stripky-casu")],
    ]},
    { t: "ZŠ Benetice", sub: [
      ["Základní informace", page("zs-zakladni-informace")],
      ["ZŠ novinky", cat("zs-novinky")],
    ]},
    { t: "Kontakty", href: page("kontakty") },
  ];

  const here = location.pathname.split("/").pop() + location.search;
  const isHere = (h) => h.endsWith(here) && here.length > 0;

  const navHtml = NAV.map((n, i) => n.sub
    ? `<li><button aria-expanded="false" aria-controls="sub${i}">${n.t}</button>
         <ul class="sub" id="sub${i}">${n.sub.map(([t, h]) => `<li><a href="${h}"${isHere(h) ? ' aria-current="page"' : ""}>${t}</a></li>`).join("")}</ul></li>`
    : `<li><a href="${n.href}"${isHere(n.href) ? ' aria-current="page"' : ""}>${n.t}</a></li>`).join("");

  document.getElementById("top").outerHTML = `
  <a class="skip" href="#obsah">Přeskočit na obsah</a>
  <header class="top"><div class="wrap">
    <a class="brand" href="${R("index.html")}" aria-label="Obec Benetice – úvod"><img src="${R("assets/img/logo.svg")}" alt="Benetice" width="59" height="58"></a>
    <button class="menu-btn" aria-expanded="false" aria-controls="nav">Menu</button>
    <nav class="nav" id="nav" aria-label="Hlavní menu"><ul>${navHtml}</ul></nav>
  </div></header>`;

  document.getElementById("foot").outerHTML = `
  <footer class="foot"><div class="wrap">
    <div class="grid">
      <img src="${R("assets/img/logo-bila.svg")}" alt="">
      <div>
        <h4>Obecní úřad Benetice</h4>
        <p>Benetice 46, 675 06 Benetice</p>
        <p><a href="tel:+420725101306">725 101 306</a> (starostka)</p>
        <p><a href="mailto:ou.benetice@seznam.cz">ou.benetice@seznam.cz</a></p>
        <p>Úřední hodiny: pátek 17:00–18:00</p>
      </div>
      <div>
        <h4>Úřední údaje</h4>
        <p>IČO 00375381</p>
        <p>Datová schránka cxxavch</p>
        <p>KB Třebíč, 14421711/0100</p>
      </div>
      <div>
        <h4>Odkazy</h4>
        <ul>
          <li><a href="https://benetice.rajce.idnes.cz/" target="_blank" rel="noopener">Fotogalerie</a></li>
          <li><a href="https://www.facebook.com/obecbenetice" target="_blank" rel="noopener">Facebook obce</a></li>
          <li><a href="https://cs.wikipedia.org/wiki/Benetice" target="_blank" rel="noopener">Benetice na Wikipedii</a></li>
          <li><a href="https://mapy.cz/zakladni?x=15.8616132&y=49.2983642&z=14&source=muni&id=5520" target="_blank" rel="noopener">Mapa obce</a></li>
        </ul>
      </div>
    </div>
    <div class="legal">
      <span>© ${new Date().getFullYear()} Obec Benetice</span>
      <span><a href="${R("uredni-deska.html")}">Úřední deska</a> · <a href="${page("povinne-zverejnovane-informace")}">Povinně zveřejňované informace</a> · <a href="${page("gdpr")}">Ochrana osobních údajů</a> · <a href="${page("prohlaseni-o-pristupnosti")}">Prohlášení o přístupnosti</a> · <a href="${R("admin/")}">Správa webu</a></span>
    </div>
  </div></footer>`;

  // menu: klik na rozbalovací položky + mobilní tlačítko
  const nav = document.getElementById("nav");
  document.querySelector(".menu-btn").addEventListener("click", (e) => {
    const on = nav.classList.toggle("show");
    e.currentTarget.setAttribute("aria-expanded", on);
  });
  nav.querySelectorAll("button").forEach((b) => b.addEventListener("click", (e) => {
    e.stopPropagation();
    const li = b.parentElement, was = li.classList.contains("open");
    nav.querySelectorAll("li.open").forEach((x) => { x.classList.remove("open"); x.firstElementChild.setAttribute("aria-expanded", "false"); });
    if (!was) { li.classList.add("open"); b.setAttribute("aria-expanded", "true"); }
  }));
  document.addEventListener("click", () => nav.querySelectorAll("li.open").forEach((x) => x.classList.remove("open")));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") nav.querySelectorAll("li.open").forEach((x) => x.classList.remove("open")); });
})();
