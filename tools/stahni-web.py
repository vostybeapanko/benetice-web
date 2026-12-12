#!/usr/bin/env python3
"""Stáhne celý obsah benetice.net přes veřejné WordPress API – bez přihlášení, zdarma.

Spuštění (Mac: Terminál, Windows: PowerShell; potřeba jen Python 3):
    python3 stahni-web.py

Vytvoří složku "benetice-export" a v ní:
    posts.json, pages.json, categories.json, media.json  – všechny texty a metadata
    media/                                               – všechny nahrané fotky a PDF
Tu složku pak zazipuj a pošli / nahraj do projektu.
"""
import json, os, sys, time, urllib.parse, urllib.request

SITE = (sys.argv[1] if len(sys.argv) > 1 else "https://benetice.net").rstrip("/")
OUT = "benetice-export"
UA = {"User-Agent": "Mozilla/5.0 (benetice export)"}


def get(url):
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read(), dict(r.headers)
        except Exception as e:  # noqa: BLE001
            if attempt == 3:
                raise
            print(f"   znovu ({e})")
            time.sleep(2 + attempt * 3)


def fetch_all(endpoint, extra=""):
    items, page = [], 1
    while True:
        url = f"{SITE}/wp-json/wp/v2/{endpoint}?per_page=100&page={page}{extra}"
        try:
            data, headers = get(url)
        except Exception as e:  # noqa: BLE001
            if page > 1 and "400" in str(e):
                break
            raise
        batch = json.loads(data)
        if not batch:
            break
        items += batch
        total = int(headers.get("X-WP-TotalPages") or headers.get("x-wp-totalpages") or 1)
        print(f"   {endpoint}: strana {page}/{total} ({len(items)} položek)")
        if page >= total:
            break
        page += 1
    return items


def main():
    os.makedirs(os.path.join(OUT, "media"), exist_ok=True)
    print(f"Stahuji z {SITE}")
    for ep, extra in [("categories", ""), ("posts", "&status=publish"), ("pages", ""), ("media", "")]:
        print(f"-> {ep}")
        items = fetch_all(ep, extra)
        with open(os.path.join(OUT, f"{ep}.json"), "w", encoding="utf-8") as f:
            json.dump(items, f, ensure_ascii=False, indent=1)
        if ep == "media":
            media = items

    print(f"-> soubory ({len(media)})")
    for i, m in enumerate(media, 1):
        src = m.get("source_url")
        if not src:
            continue
        path = urllib.parse.unquote(urllib.parse.urlparse(src).path)
        rel = path.split("/wp-content/uploads/")[-1].lstrip("/")
        dest = os.path.join(OUT, "media", *rel.split("/"))
        if os.path.exists(dest):
            continue
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        try:
            data, _ = get(urllib.parse.quote(src, safe=":/%?=&"))
            with open(dest, "wb") as f:
                f.write(data)
            print(f"   {i}/{len(media)} {rel}")
        except Exception as e:  # noqa: BLE001
            print(f"   ! nepodařilo se: {rel} ({e})")
    print(f"\nHotovo. Složka '{OUT}' je připravená – zazipuj ji a pošli.")


if __name__ == "__main__":
    main()
