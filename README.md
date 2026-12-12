# Web obce Benetice

Statický web pro **GitHub Pages** + jednoduchý admin portál s **ověřením ve dvou krocích** (heslo + kód z aplikace v telefonu). Obsah (aktuality, stránky, úřední deska, fotky, PDF) je v **Supabase** (free tarif stačí).

```
index.html            úvod
aktuality.html        výpis + rubriky + hledání  (?k=rubrika&p=strana&q=hledání)
clanek.html?s=slug    detail příspěvku
stranka.html?s=slug   textové stránky (Obecní úřad, Kontakty…)
uredni-deska.html     úřední deska (dokumenty s datem vyvěšení/sejmutí)
404.html              přesměruje staré adresy z WordPressu (benetice.net/2026/11/nazev/ → nový web)
admin/                portál pro správu obsahu
assets/               styly, skripty, písmo (vše lokálně, žádné Google Fonts ani CDN – GDPR)
data/seed.json        záložní obsah – web s ním běží i bez databáze (náhled)
supabase/schema.sql   tabulky, oprávnění, úložiště
supabase/seed.sql     úvodní obsah (10 aktualit + struktura stránek)
tools/stahni-web.py   stáhne celý starý web přes veřejné WP API
tools/import-wp.py    převede stažený web do nového (SQL + média)
```

## 1. Supabase (databáze + přihlašování)

1. Na [supabase.com](https://supabase.com) založ projekt (region **Frankfurt / eu-central-1**).
2. **SQL Editor** → vlož a spusť `supabase/schema.sql`, potom `supabase/seed.sql`.
3. **Authentication → Sign In / Providers**: vypni *Allow new users to sign up* (účty zakládá jen správce).
4. **Authentication → Multi-Factor**: TOTP musí být zapnuté (výchozí stav).
5. **Authentication → URL Configuration**: *Site URL* = adresa webu (např. `https://benetice.net`), do *Redirect URLs* přidej `https://benetice.net/admin/`.
6. **Authentication → Users → Add user**: e-mail + heslo pro starostku (a další správce). Pak v SQL Editoru:
   ```sql
   insert into public.admins (user_id, name)
   select id, 'Starostka' from auth.users where email = 'ou.benetice@seznam.cz';
   ```
7. **Project Settings → API**: zkopíruj *Project URL* a *anon public* klíč do `assets/js/config.js`.

## 2. GitHub Pages

1. Nahraj obsah této složky do nového repozitáře (např. `benetice-web`).
2. **Settings → Pages** → Source: *Deploy from a branch*, větev `main`, složka `/ (root)`.
3. Vlastní doména: do **Custom domain** zadej `benetice.net`, u registrátora nastav DNS:
   `A` záznamy na `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` a `CNAME www → <uživatel>.github.io`. Pak zaškrtni *Enforce HTTPS*.
   (Doménu přepni, až bude obsah přenesený – do té doby běží starý web dál.)

## 3. Přenos obsahu ze starého webu

```bash
python3 tools/stahni-web.py                 # vytvoří složku benetice-export
python3 tools/import-wp.py benetice-export  # zkopíruje média do media/, vytvoří supabase/import.sql
```
`supabase/import.sql` spusť v SQL Editoru, složku `media/` commitni do repa. Import lze pouštět opakovaně (aktualizuje podle adresy příspěvku).

## Správci webu

V adminu je záložka **Správci**: pozvání nového správce e-mailem, přejmenování, reset 2FA (nový telefon) a odebrání. Běží přes Edge Function `supabase/functions/admins` (servisní klíč je jen na serveru, volat ji smí pouze správce ověřený 2FA). Záložka **Můj účet** slouží ke změně hesla.

## Archiv ze starého webu

Obsah převzatý z WordPressu je v `data/seed.json` (a soubory v `media/`). Web ho spojuje s databází: co správce v adminu upraví, uloží se do databáze a má přednost; smazání archivního příspěvku ho v databázi označí jako skrytý.

## Jak funguje 2FA

* Přihlášení e-mailem a heslem → při prvním přihlášení se zobrazí QR kód pro Google/Microsoft Authenticator → od té doby se vždy chce 6místný kód.
* Oprávnění k zápisu kontroluje **databáze** (RLS pravidla vyžadují úroveň `aal2` = ověřeno druhým faktorem a účet v tabulce `admins`). Kdo by obešel formulář, stejně nic nezapíše.
* Po 30 minutách nečinnosti portál odhlásí.
* Ztracený telefon: v Supabase → Authentication → Users → uživatel → *Remove MFA factor*, při dalším přihlášení si nastaví nový.

## Úpravy

* Menu: `assets/js/layout.js` (pole `NAV`).
* Rubriky: `CATS` v `assets/js/data.js` a `admin/admin.js`.
* Barvy a písmo: `:root` v `assets/css/style.css`.
