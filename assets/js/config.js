// Napojení na Supabase. Hodnoty najdeš v Supabase → Project Settings → API.
// "anon" klíč je veřejný (smí být v kódu) – zápis chrání pravidla v databázi + 2FA.
// Dokud jsou prázdné, web běží z data/seed.json (náhled bez databáze).
window.BENE_CONFIG = {
  supabaseUrl: "",
  supabaseAnonKey: "",
  perPage: 10,
};
