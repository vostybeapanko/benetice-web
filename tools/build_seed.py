"""Vytvoří data/seed.json a supabase/seed.sql z uloženého úvodu starého webu.

Použití:  python3 -I tools/build_seed.py <cesta/k/index.html ze saveweb2zip>
Seed obsahuje jen to, co bylo na úvodní stránce (10 aktualit, texty, kontakty).
Plný obsah doplní tools/import-wp.py z exportu WordPressu.
"""
import html, json, re, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
src = pathlib.Path(sys.argv[1]).read_text(encoding="utf-8")

# obrázek na starém webu -> soubor v data/media
MEDIA = {
    "Nalez1": "nalez.jpg", "Helloween": "halloween.png", "Konec-pr": "konec-prazdnin.png",
    "Cyklist": "cyklisti.jpg", "kola2-2026": "cechtinska-kola.jpg",
    "Situace-dopravn": "objizdka.jpg", "Smute": "smutecni-oznameni.jpg",
}

posts = []
start, end = src.find("nejnovější"), src.find("Stránkování")
for li in re.findall(r'<li class="site-archive-post.*?</li>', src[start:end], re.S):
    url = re.search(r'<h2 class="entry-title"><a href="([^"]+)"', li).group(1)
    title = html.unescape(re.search(r'title="Permalink to ([^"]+)"', li).group(1))
    date = re.search(r'datetime="([^"]+)"', li).group(1)
    cat = re.search(r'category-([a-z0-9-]+)', li).group(1)
    ex = re.search(r'<p class="entry-excerpt">(.*?)</p>', li, re.S)
    ex = html.unescape(re.sub(r"<[^>]+>", "", ex.group(1))).replace("\xa0", " ").strip() if ex else ""
    ex = ex.replace("[…]", "…").strip()
    img = re.search(r'src="images/([^"]+)"', li)
    cover = None
    if img:
        name = html.unescape(img.group(1))
        from urllib.parse import unquote
        name = unquote(name)
        for k, v in MEDIA.items():
            if k in name:
                cover = f"data/media/{v}"
    slug = url.rstrip("/").split("/")[-1]
    body = f"<p>{html.escape(ex)}</p>" if ex else ""
    posts.append(dict(slug=slug, title=title, excerpt=ex, body=body, category=cat,
                      cover_url=cover, published_at=date, legacy_url=url, status="published"))

ABOUT = ("Benetice najdete 10 km severně od města Třebíč ve výšce 566 m nad mořem. Správní obvod obce "
         "s rozšířenou působností – město Třebíč. Katastrální území má rozlohu 491 ha. K 1. 12. 2026 žije v obci 188 obyvatel "
         "(Benetice 132, místní část Věstoňovice 56). Benetice měly vlastní samosprávu až do roku 1978. "
         "Poté byla obec integrována pod MNV Svatoslav. Od roku 1990 má obec opět samosprávu vlastní. "
         "Hlavní dominantu Benetic tvoří kostel sv. Marka, vystavěný v letech 1853–1859. Ráz krajiny je členitý, "
         "kopcovitý s rozptýlenými žulosyenitovými ostrůvky a balvanitými útvary. "
         "Zeměpisné souřadnice 49.2976369 N, 15.8673328 E.")

CONTACT = """<h2>Obecní úřad Benetice</h2>
<p>Benetice 46, 675 06 Benetice</p>
<table>
<tr><th>Telefon</th><td><a href="tel:+420725101306">725 101 306</a> (starostka)</td></tr>
<tr><th>E-mail</th><td><a href="mailto:ou.benetice@seznam.cz">ou.benetice@seznam.cz</a></td></tr>
<tr><th>Datová schránka</th><td>cxxavch</td></tr>
<tr><th>IČO</th><td>00375381</td></tr>
<tr><th>Bankovní spojení</th><td>KB Třebíč, 14421711/0100</td></tr>
<tr><th>Úřední hodiny</th><td>pátek 17:00–18:00</td></tr>
</table>"""

B = "https://benetice.net"
pages = [
    # (slug, title, section, legacy path, body)
    ("urad-a-samosprava", "Obecní úřad", "urad", "/urad-a-samosprava/", ""),
    ("uredni-deska", "Úřední deska", "urad", "/urad-a-samosprava/uredni-deska/", ""),
    ("zastupitelstvo-obce", "Zastupitelstvo obce", "urad", "/urad-a-samosprava/zastupitelstvo-obce/", ""),
    ("zasedani-zo", "Zasedání ZO", "urad", "/urad-a-samosprava/zasedani-zo/", ""),
    ("vyhlasky-a-narizeni", "Vyhlášky a nařízení", "urad", "/urad-a-samosprava/vyhlasky-a-narizeni/", ""),
    ("rozpocet-obce", "Rozpočet obce", "urad", "/urad-a-samosprava/rozpocet_obce/", ""),
    ("rozpocet-zs", "Rozpočet ZŠ Benetice", "urad", "/urad-a-samosprava/rozpocet-zs/", ""),
    ("uzemni-plan-obce", "Územní plán obce", "urad", "/urad-a-samosprava/uzemni-plan-obce/", ""),
    ("kontakty", "Kontakty", "urad", "/urad-a-samosprava/kontakty/", CONTACT),
    ("krizove-rizeni", "Krizové řízení a ochrana obyvatelstva", "urad", "/urad-a-samosprava/krizove-rizeni/", ""),
    ("gdpr", "Ochrana osobních údajů (GDPR)", "urad", "/urad-a-samosprava/gdpr/", ""),
    ("profil-zadavatele", "Profil zadavatele a veřejné zakázky", "urad", "/profil-zadavatele-a-verejne-zakazky/", ""),
    ("povinne-zverejnovane-informace", "Povinně zveřejňované informace", "urad", "/povinne-zverejnovane-informace/", ""),
    ("jednaci-rad-obce", "Jednací řád obce", "urad", "/jednaci-rad-obce/", ""),
    ("prohlaseni-o-pristupnosti", "Prohlášení o přístupnosti", "urad", "/prohlaseni-o-pristupnosti/", ""),
    ("o-obci", "O obci", "obec", "/o-obci/", f"<p>{ABOUT}</p>"),
    ("zivot-v-obci", "Život v obci", "zivot", "/zivot-v-obci/", ""),
    ("hasici-benetice", "Hasiči Benetice", "zivot", "/zivot-v-obci/hasici-benetice/",
     '<p>Sbor dobrovolných hasičů Benetice. Aktuality jednotky najdete na '
     '<a href="https://www.facebook.com/jsdhbenetice">Facebooku JSDH Benetice</a>.</p>'),
    ("knihovna", "Knihovna", "zivot", "/zivot-v-obci/knihovna/", ""),
    ("kostel-sv-marka", "Kostel sv. Marka a fara", "zivot", "/zivot-v-obci/kostel-sv-marka/",
     "<p>Hlavní dominantu Benetic tvoří kostel sv. Marka, vystavěný v letech 1853–1859.</p>"),
    ("rozpis-uklid", "Rozpis úklidu kostela", "zivot", "/zivot-v-obci/kostel-sv-marka/rozpis-uklid/", ""),
    ("zpravodaj-obce", "Zpravodaj obce", "zivot", "/zivot-v-obci/zpravodaj-obce-benetice/", ""),
    ("kronika-obce", "Kronika obce", "zivot", "/kronika-obce-benetice/", ""),
    ("zs-benetice", "ZŠ Benetice", "zs", "/zs-benetice/", ""),
    ("zs-zakladni-informace", "Základní informace", "zs", "/zs-benetice/zakladni-informace/", ""),
]
OBSAH = ROOT / "tools" / "obsah"   # texty povinných stránek (zákonné náležitosti)
def body_for(slug, default):
    f = OBSAH / f"{slug}.html"
    return f.read_text(encoding="utf-8").strip() if f.exists() else default
pages = [dict(slug=s, title=t, section=sec, sort=i, legacy_url=B + p, body=body_for(s, b))
         for i, (s, t, sec, p, b) in enumerate(pages)]

(ROOT / "data" / "seed.json").write_text(
    json.dumps({"posts": posts, "pages": pages, "notices": []}, ensure_ascii=False, indent=1), encoding="utf-8")

def q(v):
    if v is None:
        return "null"
    return "'" + str(v).replace("'", "''") + "'"

sql = ["-- Úvodní obsah převzatý z úvodní stránky benetice.net (vygenerováno tools/build_seed.py)"]
for p in posts:
    sql.append(
        "insert into public.posts (slug,title,excerpt,body,category,cover_url,published_at,legacy_url,status) values ("
        + ",".join(q(p[k]) for k in ["slug", "title", "excerpt", "body", "category", "cover_url", "published_at", "legacy_url", "status"])
        + ") on conflict (slug) do nothing;")
for p in pages:
    sql.append(
        "insert into public.pages (slug,title,body,section,sort,legacy_url) values ("
        + ",".join(q(p[k]) for k in ["slug", "title", "body", "section", "sort", "legacy_url"])
        + ") on conflict (slug) do nothing;")
(ROOT / "supabase" / "seed.sql").write_text("\n".join(sql) + "\n", encoding="utf-8")
print(len(posts), "příspěvků,", len(pages), "stránek")

# 404.html – přesměrování starých adres
m = {p["legacy_url"].replace(B, ""): p["slug"] for p in pages}
tpl = (ROOT / "tools" / "404.template.html").read_text(encoding="utf-8")
(ROOT / "404.html").write_text(tpl.replace("__PAGES__", json.dumps(m, ensure_ascii=False)), encoding="utf-8")
