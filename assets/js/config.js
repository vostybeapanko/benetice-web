// Napojení na Supabase. Hodnoty najdeš v Supabase → Project Settings → API.
// "anon" klíč je veřejný (smí být v kódu) – zápis chrání pravidla v databázi + 2FA.
// Dokud jsou prázdné, web běží z data/seed.json (náhled bez databáze).
window.BENE_CONFIG = {
  supabaseUrl: "https://cgebrcjtgyusurybuncq.supabase.co",
  supabaseAnonKey: "sb_publishable_mZz7xrXyPfgKaGW3fwnMZg_S7jJ8dvi",
  perPage: 10,
};

// Odkaz z e-mailu (pozvánka, obnova hesla) může dorazit na úvodní stránku – předáme ho do adminu.
if (/type=(invite|recovery|magiclink|signup)/.test(location.hash) && !/\/admin\/?$/.test(location.pathname)) {
  location.replace(location.pathname.replace(/[^/]*$/, "") + "admin/" + location.hash);
}
