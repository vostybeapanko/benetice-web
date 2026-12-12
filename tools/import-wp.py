"""Převede složku z tools/stahni-web.py na obsah nového webu.

Použití (z kořene repozitáře):
    python3 tools/import-wp.py cesta/k/benetice-export

Udělá:
  * zkopíruje fotky a PDF do  media/  (GitHub Pages je pak servíruje přímo)
  * přepíše odkazy  benetice.net/wp-content/uploads/...  ->  media/...
  * vytvoří  supabase/import.sql  (vlož do Supabase → SQL Editor; přepíše/aktualizuje podle adresy)
  * aktualizuje  data/seed.json  (náhled webu bez databáze)
"""
import html, json, os, re, shutil, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
EXP = pathlib.Path(sys.argv[1])
load = lambda n: json.loads((EXP / f"{n}.json").read_text(encoding="utf-8"))
cats, posts, pages, media = load("categories"), load("posts"), load("pages"), load("media")

# --- média ---
src_media = EXP / "media"
dst_media = ROOT / "media"
have = set()
for p in src_media.rglob("*"):
    if p.is_file():
        rel = p.relative_to(src_media).as_posix()
        (dst_media / rel).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(p, dst_media / rel)
        have.add(rel)
print(f"média: {len(have)} souborů -> media/")

UP = re.compile(r'(?:https?:)?//(?:www\.)?benetice\.net/wp-content/uploads/([^"\'\s)<>]+)')
SIZE = re.compile(r"-\d+x\d+(\.\w+)$")

def fix_url(m):
    from urllib.parse import unquote
    rel = unquote(m.group(1))
    if rel not in have:
        alt = SIZE.sub(r"\1", rel)          # zmenšenina -> originál
        if alt in have:
            rel = alt
    return "media/" + rel

def fix(htm):
    htm = UP.sub(fix_url, htm or "")
    htm = re.sub(r'\s(srcset|sizes)="[^"]*"', "", htm)   # srcset by mířil na neexistující zmenšeniny
    htm = re.sub(r'https?://(?:www\.)?benetice\.net/(\d{4})/(\d{2})/([^/"]+)/?', r"clanek.html?s=\3", htm)
    return htm.strip()

text = lambda h: re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", h or ""))).replace("[…]", "…").strip()
cat_slug = {c["id"]: c["slug"] for c in cats}
media_url = {m["id"]: m.get("source_url") for m in media}

# --- příspěvky ---
out_posts = []
for p in posts:
    cs = [cat_slug.get(c, "aktuality") for c in p.get("categories", [])]
    cat = next((c for c in cs if c != "aktuality"), cs[0] if cs else "aktuality")
    cover = media_url.get(p.get("featured_media"))
    cover = UP.sub(fix_url, cover) if cover else None
    out_posts.append(dict(
        slug=p["slug"], title=text(p["title"]["rendered"]), excerpt=text(p["excerpt"]["rendered"])[:300] or None,
        body=fix(p["content"]["rendered"]), category=cat, cover_url=cover,
        published_at=p["date_gmt"] + "+00:00", legacy_url=p["link"], status="published"))

# --- stránky: spáruj se strukturou nového webu podle staré adresy ---
seed = json.loads((ROOT / "data" / "seed.json").read_text(encoding="utf-8"))
by_legacy = {pg["legacy_url"].rstrip("/"): pg for pg in seed["pages"]}
out_pages = []
for p in pages:
    link = p["link"].rstrip("/")
    known = by_legacy.get(link)
    path = link.split("benetice.net")[-1]
    section = known["section"] if known else (
        "urad" if path.startswith("/urad") else "zivot" if path.startswith("/zivot") else "zs" if path.startswith("/zs") else "obec")
    body = fix(p["content"]["rendered"])
    out_pages.append(dict(
        slug=known["slug"] if known else p["slug"], title=known["title"] if known else text(p["title"]["rendered"]),
        body=body or (known or {}).get("body", ""), section=section,
        sort=known["sort"] if known else 100 + p.get("menu_order", 0), legacy_url=p["link"]))
# stránky ze seedu, které ve WP nebyly, nech
got = {p["slug"] for p in out_pages}
out_pages += [p for p in seed["pages"] if p["slug"] not in got]

# --- výstupy ---
seed.update(posts=out_posts, pages=out_pages)
(ROOT / "data" / "seed.json").write_text(json.dumps(seed, ensure_ascii=False, indent=1), encoding="utf-8")

def q(v):
    return "null" if v is None else "'" + str(v).replace("'", "''") + "'"
sql = ["-- Import z WordPressu benetice.net (tools/import-wp.py)", "begin;"]
for p in out_posts:
    k = ["slug", "title", "excerpt", "body", "category", "cover_url", "published_at", "legacy_url", "status"]
    sql.append(f"insert into public.posts ({','.join(k)}) values ({','.join(q(p[x]) for x in k)}) on conflict (slug) do update set "
               + ",".join(f"{x}=excluded.{x}" for x in k[1:]) + ";")
for p in out_pages:
    k = ["slug", "title", "body", "section", "sort", "legacy_url"]
    sql.append(f"insert into public.pages ({','.join(k)}) values ({','.join(q(p[x]) for x in k)}) on conflict (slug) do update set "
               + ",".join(f"{x}=excluded.{x}" for x in k[1:]) + ";")
sql.append("commit;")
(ROOT / "supabase" / "import.sql").write_text("\n".join(sql) + "\n", encoding="utf-8")
print(f"{len(out_posts)} příspěvků, {len(out_pages)} stránek -> supabase/import.sql + data/seed.json")
