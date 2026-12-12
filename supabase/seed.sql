-- Úvodní obsah převzatý z úvodní stránky benetice.net (vygenerováno tools/build_seed.py)
insert into public.posts (slug,title,excerpt,body,category,cover_url,published_at,legacy_url,status) values ('ztraty-a-nalezy','Ztráty a nálezy','Majitel nálezu se přihlásil 🙂 Přátelé, při toulkách přírodou se svým psím kamarádem Maxem obvykle sbírám plechovky, PET lahve a další odpadky. To do přírody nepatří.Dnes jsem ale našel něco …','<p>Majitel nálezu se přihlásil 🙂 Přátelé, při toulkách přírodou se svým psím kamarádem Maxem obvykle sbírám plechovky, PET lahve a další odpadky. To do přírody nepatří.Dnes jsem ale našel něco …</p>','aktuality','data/media/nalez.jpg','2026-11-24T15:37:20+00:00','https://benetice.net/2026/11/ztraty-a-nalezy/','published') on conflict (slug) do nothing;
insert into public.posts (slug,title,excerpt,body,category,cover_url,published_at,legacy_url,status) values ('pozvanka-na-halloweenskou-stezku','Pozvánka na Halloweenskou stezku','','','aktuality','data/media/halloween.png','2026-10-16T16:33:45+00:00','https://benetice.net/2026/10/pozvanka-na-halloweenskou-stezku/','published') on conflict (slug) do nothing;
insert into public.posts (slug,title,excerpt,body,category,cover_url,published_at,legacy_url,status) values ('prejezd-vysociny-kolmo-xvi','Přejezd Vysočiny kolmo XVI.','Nejedeme na závody, ale na vyjížďku rodným krajem! Kdy a kde: neděle 6.9.2026 v 9.00 hod od sokolovny v Okříškách (Třebíčáci a Okřešičáci se mohou připojit v 9.35 na Vantyberku, Benetičáci a Čechtíňáci …','<p>Nejedeme na závody, ale na vyjížďku rodným krajem! Kdy a kde: neděle 6.9.2026 v 9.00 hod od sokolovny v Okříškách (Třebíčáci a Okřešičáci se mohou připojit v 9.35 na Vantyberku, Benetičáci a Čechtíňáci …</p>','aktuality','data/media/cyklisti.jpg','2026-08-24T09:51:43+00:00','https://benetice.net/2026/08/prejezd-vysociny-kolmo-xvi/','published') on conflict (slug) do nothing;
insert into public.posts (slug,title,excerpt,body,category,cover_url,published_at,legacy_url,status) values ('zakonceni-prazdnin','Zakončení prázdnin','','','aktuality','data/media/konec-prazdnin.png','2026-08-21T15:39:52+00:00','https://benetice.net/2026/08/zakonceni-prazdnin/','published') on conflict (slug) do nothing;
insert into public.posts (slug,title,excerpt,body,category,cover_url,published_at,legacy_url,status) values ('zakaz-zalevani','Zákaz zalévání','','','aktuality',null,'2026-08-15T16:56:55+00:00','https://benetice.net/2026/08/zakaz-zalevani/','published') on conflict (slug) do nothing;
insert into public.posts (slug,title,excerpt,body,category,cover_url,published_at,legacy_url,status) values ('cechtinska-kola-2','Čechtínská kola','Čechtínská kola XXIV ročník. Cyklistický kroužek Čechtín pořádá v neděli 23.8.2026 tradiční cyklisticko-turistickou akci o délce 31,5 km, převýšení 430 m (nebo 63 km, převýšení 860 m). Účastnit se mohou ženy a muži ve věku …','<p>Čechtínská kola XXIV ročník. Cyklistický kroužek Čechtín pořádá v neděli 23.8.2026 tradiční cyklisticko-turistickou akci o délce 31,5 km, převýšení 430 m (nebo 63 km, převýšení 860 m). Účastnit se mohou ženy a muži ve věku …</p>','aktuality','data/media/cechtinska-kola.jpg','2026-07-27T08:38:56+00:00','https://benetice.net/2026/07/cechtinska-kola-2/','published') on conflict (slug) do nothing;
insert into public.posts (slug,title,excerpt,body,category,cover_url,published_at,legacy_url,status) values ('objizdka','Objížďka','V příloze je plánek dopravní objížďky Věstoňovice – Bal. most v období 18.5. – 31.7.2026','<p>V příloze je plánek dopravní objížďky Věstoňovice – Bal. most v období 18.5. – 31.7.2026</p>','aktuality','data/media/objizdka.jpg','2026-04-10T15:59:42+00:00','https://benetice.net/2026/04/objizdka/','published') on conflict (slug) do nothing;
insert into public.posts (slug,title,excerpt,body,category,cover_url,published_at,legacy_url,status) values ('pozor-pri-zateplovani-budov-na-energeticka-zarizeni','Pozor při zateplování budov na energetická zařízení!','','','aktuality',null,'2026-02-19T17:11:59+00:00','https://benetice.net/2026/02/pozor-pri-zateplovani-budov-na-energeticka-zarizeni/','published') on conflict (slug) do nothing;
insert into public.posts (slug,title,excerpt,body,category,cover_url,published_at,legacy_url,status) values ('nakaza-ptaci-chripkou-v-rudikove','Nákaza Ptačí chřipkou  v Rudíkově','','','aktuality',null,'2026-02-19T17:08:58+00:00','https://benetice.net/2026/02/nakaza-ptaci-chripkou-v-rudikove/','published') on conflict (slug) do nothing;
insert into public.posts (slug,title,excerpt,body,category,cover_url,published_at,legacy_url,status) values ('smutecni-oznameni-8','Smuteční oznámení','Album – opustili nás','<p>Album – opustili nás</p>','aktuality','data/media/smutecni-oznameni.jpg','2026-02-04T15:40:28+00:00','https://benetice.net/2026/02/smutecni-oznameni-8/','published') on conflict (slug) do nothing;
insert into public.pages (slug,title,body,section,sort,legacy_url) values ('urad-a-samosprava','Obecní úřad','','urad','0','https://benetice.net/urad-a-samosprava/') on conflict (slug) do nothing;
insert into public.pages (slug,title,body,section,sort,legacy_url) values ('uredni-deska','Úřední deska','<p>Elektronická úřední deska obce Benetice podle § 26 zákona č. 500/2004 Sb., správního řádu. Fyzická úřední deska je umístěna u budovy obecního úřadu, Benetice 46.</p>','urad','1','https://benetice.net/urad-a-samosprava/uredni-deska/') on conflict (slug) do nothing;
insert into public.pages (slug,title,body,section,sort,legacy_url) values ('zastupitelstvo-obce','Zastupitelstvo obce','','urad','2','https://benetice.net/urad-a-samosprava/zastupitelstvo-obce/') on conflict (slug) do nothing;
insert into public.pages (slug,title,body,section,sort,legacy_url) values ('zasedani-zo','Zasedání ZO','','urad','3','https://benetice.net/urad-a-samosprava/zasedani-zo/') on conflict (slug) do nothing;
insert into public.pages (slug,title,body,section,sort,legacy_url) values ('vyhlasky-a-narizeni','Vyhlášky a nařízení','<p>Obecně závazné vyhlášky a nařízení obce Benetice. Od 1. 1. 2021 se právní předpisy obcí vyhlašují ve <a href="https://sbirkapp.gov.cz/">Sbírce právních předpisů územních samosprávných celků</a>, kde je najdete v úplném znění.</p>
<p><mark class="todo">K doplnění: seznam platných vyhlášek (přenese se ze starého webu).</mark></p>','urad','4','https://benetice.net/urad-a-samosprava/vyhlasky-a-narizeni/') on conflict (slug) do nothing;
insert into public.pages (slug,title,body,section,sort,legacy_url) values ('rozpocet-obce','Rozpočet obce','<p>Obec zveřejňuje rozpočtové dokumenty podle zákona č. 250/2000 Sb., o rozpočtových pravidlech územních rozpočtů:</p>
<ul>
<li><strong>Návrh rozpočtu a návrh střednědobého výhledu</strong> nejméně 15 dnů před projednáním v zastupitelstvu (zde a na úřední desce).</li>
<li><strong>Schválený rozpočet a střednědobý výhled</strong> do 30 dnů od schválení.</li>
<li><strong>Rozpočtová opatření</strong> do 30 dnů od schválení.</li>
<li><strong>Návrh závěrečného účtu</strong> se zprávou o výsledku přezkoumání hospodaření nejméně 15 dnů před projednáním a <strong>schválený závěrečný účet</strong> do 30 dnů od schválení.</li>
</ul>
<p>Do listinné podoby dokumentů lze nahlédnout na obecním úřadě v úředních hodinách.</p>
<p>Podrobné údaje o hospodaření obce: <a href="https://monitor.statnipokladna.cz/ucetni-jednotka/00375381">Monitor státní pokladny – Obec Benetice</a>. Smlouvy zveřejňované podle zákona o registru smluv: <a href="https://smlouvy.gov.cz/">Registr smluv</a>.</p>
<h2>Dokumenty</h2>
<p><mark class="todo">K doplnění: rozpočet, střednědobý výhled, rozpočtová opatření a závěrečné účty (PDF) – nahrají se při přenosu obsahu ze starého webu.</mark></p>','urad','5','https://benetice.net/urad-a-samosprava/rozpocet_obce/') on conflict (slug) do nothing;
insert into public.pages (slug,title,body,section,sort,legacy_url) values ('rozpocet-zs','Rozpočet ZŠ Benetice','','urad','6','https://benetice.net/urad-a-samosprava/rozpocet-zs/') on conflict (slug) do nothing;
insert into public.pages (slug,title,body,section,sort,legacy_url) values ('uzemni-plan-obce','Územní plán obce','','urad','7','https://benetice.net/urad-a-samosprava/uzemni-plan-obce/') on conflict (slug) do nothing;
insert into public.pages (slug,title,body,section,sort,legacy_url) values ('kontakty','Kontakty','<h2>Obecní úřad Benetice</h2>
<p>Benetice 46, 675 06 Benetice</p>
<table>
<tr><th>Telefon</th><td><a href="tel:+420725101306">725 101 306</a> (starostka)</td></tr>
<tr><th>E-mail</th><td><a href="mailto:ou.benetice@seznam.cz">ou.benetice@seznam.cz</a></td></tr>
<tr><th>Datová schránka</th><td>cxxavch</td></tr>
<tr><th>IČO</th><td>00375381</td></tr>
<tr><th>Bankovní spojení</th><td>KB Třebíč, 14421711/0100</td></tr>
<tr><th>Úřední hodiny</th><td>pátek 17:00–18:00</td></tr>
</table>','urad','8','https://benetice.net/urad-a-samosprava/kontakty/') on conflict (slug) do nothing;
insert into public.pages (slug,title,body,section,sort,legacy_url) values ('krizove-rizeni','Krizové řízení a ochrana obyvatelstva','','urad','9','https://benetice.net/urad-a-samosprava/krizove-rizeni/') on conflict (slug) do nothing;
insert into public.pages (slug,title,body,section,sort,legacy_url) values ('gdpr','Ochrana osobních údajů (GDPR)','<p>Obec Benetice zpracovává osobní údaje v souladu s nařízením Evropského parlamentu a Rady (EU) 2016/679 (GDPR) a zákonem č. 110/2019 Sb., o zpracování osobních údajů.</p>
<h2>Správce osobních údajů</h2>
<p>Obec Benetice, Benetice 46, 675 06 Benetice, IČO 00375381, datová schránka cxxavch, e-mail <a href="mailto:ou.benetice@seznam.cz">ou.benetice@seznam.cz</a>.</p>
<h2>Pověřenec pro ochranu osobních údajů</h2>
<p><mark class="todo">K doplnění: jméno nebo název pověřence, e-mail a telefon (obec má povinnost pověřence jmenovat a jeho kontakt zveřejnit).</mark></p>
<h2>Proč a jak údaje zpracováváme</h2>
<p>Osobní údaje zpracováváme především k plnění právních povinností obce a při výkonu veřejné moci (např. evidence obyvatel, místní poplatky, správní řízení, vyřizování žádostí a podání). Údaje uchováváme po dobu stanovenou zákonem a spisovým a skartačním plánem obce.</p>
<h2>Vaše práva</h2>
<p>Máte právo na přístup ke svým osobním údajům, na jejich opravu nebo výmaz, na omezení zpracování, právo vznést námitku a právo podat stížnost u Úřadu pro ochranu osobních údajů (<a href="https://uoou.gov.cz">www.uoou.gov.cz</a>). Žádost můžete podat na kontaktech obce uvedených výše.</p>
<h2>Cookies a měření návštěvnosti</h2>
<p>Tyto stránky nepoužívají analytické ani reklamní cookies a návštěvnost neměří. Ukládá se pouze to, co je nezbytné pro přihlášení správců webu. Vložený informační kanál Munipolis provozuje společnost Munipolis s.r.o. podle vlastních zásad.</p>','urad','10','https://benetice.net/urad-a-samosprava/gdpr/') on conflict (slug) do nothing;
insert into public.pages (slug,title,body,section,sort,legacy_url) values ('profil-zadavatele','Profil zadavatele a veřejné zakázky','<p>Veřejné zakázky obce Benetice se uveřejňují na profilu zadavatele podle zákona č. 134/2016 Sb., o zadávání veřejných zakázek.</p>
<p><mark class="todo">K doplnění: odkaz na profil zadavatele obce (např. Tender arena / Věstník veřejných zakázek).</mark></p>','urad','11','https://benetice.net/profil-zadavatele-a-verejne-zakazky/') on conflict (slug) do nothing;
insert into public.pages (slug,title,body,section,sort,legacy_url) values ('povinne-zverejnovane-informace','Povinně zveřejňované informace','<p>Informace zveřejňované podle § 5 odst. 1 a 2 zákona č. 106/1999 Sb., o svobodném přístupu k informacím, ve struktuře podle přílohy č. 1 vyhlášky č. 515/2020 Sb.</p>
<h2>1. Název</h2>
<p>Obec Benetice</p>
<h2>2. Důvod a způsob založení</h2>
<p>Obec Benetice je územním samosprávným celkem, veřejnoprávní korporací s vlastním majetkem, která vystupuje v právních vztazích svým jménem a nese odpovědnost z nich vyplývající. Postavení, působnost a orgány obce upravuje zákon č. 128/2000 Sb., o obcích (obecní zřízení). Obec pečuje o všestranný rozvoj svého území a o potřeby svých občanů (samostatná působnost) a v rozsahu stanoveném zákony vykonává státní správu (přenesená působnost). Samosprávu má obec Benetice opět od roku 1990.</p>
<h2>3. Organizační struktura</h2>
<ul>
<li><strong>Zastupitelstvo obce</strong> – nejvyšší orgán obce, rozhoduje ve věcech samostatné působnosti. <a href="stranka.html?s=zastupitelstvo-obce">Členové zastupitelstva</a></li>
<li><strong>Starostka</strong> – zastupuje obec navenek, stojí v čele obecního úřadu.</li>
<li><strong>Místostarosta</strong> – zastupuje starostku v době její nepřítomnosti.</li>
<li><strong>Finanční výbor a kontrolní výbor</strong> – výbory zastupitelstva zřízené podle § 117 zákona o obcích.</li>
<li><strong>Obecní úřad</strong> – tvoří jej starostka, místostarosta a případní zaměstnanci obce.</li>
</ul>
<h2>4. Kontaktní spojení</h2>
<h3>4.1 Kontaktní poštovní adresa</h3>
<p>Obecní úřad Benetice, Benetice 46, 675 06 Benetice</p>
<h3>4.2 Adresa úřadovny pro osobní návštěvu</h3>
<p>Obecní úřad Benetice, Benetice 46, 675 06 Benetice</p>
<h3>4.3 Úřední hodiny</h3>
<p>pátek 17:00–18:00, mimo úřední hodiny po telefonické domluvě</p>
<h3>4.4 Telefonní čísla</h3>
<p>Starostka: <a href="tel:+420725101306">+420 725 101 306</a></p>
<h3>4.5 Adresa internetových stránek</h3>
<p><a href="https://benetice.net">https://benetice.net</a></p>
<h3>4.6 Adresa podatelny</h3>
<p>Obecní úřad Benetice, Benetice 46, 675 06 Benetice (v úředních hodinách)</p>
<h3>4.7 Elektronická adresa podatelny</h3>
<p><a href="mailto:ou.benetice@seznam.cz">ou.benetice@seznam.cz</a></p>
<h3>4.8 Datová schránka</h3>
<p>cxxavch</p>
<h2>5. Případné platby lze poukázat</h2>
<p>Komerční banka, pobočka Třebíč, č. ú. 14421711/0100. Jako variabilní symbol uveďte číslo popisné nebo symbol sdělený obecním úřadem.</p>
<h2>6. IČO</h2>
<p>00375381</p>
<h2>7. DIČ</h2>
<p><mark class="todo">K doplnění: DIČ obce, případně „Obec není plátcem DPH“.</mark></p>
<h2>8. Dokumenty</h2>
<h3>8.1 Seznamy hlavních dokumentů</h3>
<ul>
<li><a href="stranka.html?s=uzemni-plan-obce">Územní plán obce</a></li>
<li><a href="stranka.html?s=jednaci-rad-obce">Jednací řád zastupitelstva</a></li>
<li><a href="stranka.html?s=zasedani-zo">Zápisy a usnesení ze zasedání zastupitelstva</a></li>
<li><a href="stranka.html?s=vyhlasky-a-narizeni">Obecně závazné vyhlášky a nařízení</a></li>
</ul>
<h3>8.2 Rozpočet</h3>
<p>Schválený rozpočet, střednědobý výhled rozpočtu, rozpočtová opatření a závěrečné účty jsou zveřejněny na stránce <a href="stranka.html?s=rozpocet-obce">Rozpočet obce</a>. Rozepsané údaje o hospodaření obce najdete také v aplikaci Ministerstva financí <a href="https://monitor.statnipokladna.cz/ucetni-jednotka/00375381">Monitor státní pokladny</a>.</p>
<h2>9. Žádosti o informace</h2>
<p>Žádost o informaci podle zákona č. 106/1999 Sb. lze podat ústně v úředních hodinách, písemně na adresu obecního úřadu, elektronicky na <a href="mailto:ou.benetice@seznam.cz">ou.benetice@seznam.cz</a> nebo datovou schránkou cxxavch. Z žádosti musí být zřejmé, kterému povinnému subjektu je určena, že se žadatel domáhá poskytnutí informace podle tohoto zákona, a musí obsahovat jméno, příjmení, datum narození a adresu žadatele (u právnické osoby název, IČO a adresu sídla). Informace se poskytuje nejpozději do 15 dnů od přijetí žádosti; ze závažných důvodů lze lhůtu prodloužit nejvýše o 10 dní.</p>
<h2>10. Příjem podání a podnětů</h2>
<p>Podání, podněty a stížnosti lze činit ústně v úředních hodinách, písemně na adresu obecního úřadu, elektronicky na <a href="mailto:ou.benetice@seznam.cz">ou.benetice@seznam.cz</a> nebo datovou schránkou cxxavch.</p>
<h2>11. Předpisy</h2>
<h3>11.1 Nejdůležitější používané předpisy</h3>
<ul>
<li>zákon č. 128/2000 Sb., o obcích (obecní zřízení)</li>
<li>zákon č. 106/1999 Sb., o svobodném přístupu k informacím</li>
<li>zákon č. 250/2000 Sb., o rozpočtových pravidlech územních rozpočtů</li>
<li>zákon č. 500/2004 Sb., správní řád</li>
<li>zákon č. 99/2019 Sb., o přístupnosti internetových stránek a mobilních aplikací</li>
<li>nařízení (EU) 2016/679 (GDPR) a zákon č. 110/2019 Sb., o zpracování osobních údajů</li>
</ul>
<p>Platné znění předpisů najdete v systému <a href="https://www.e-sbirka.cz/">e-Sbírka</a>.</p>
<h3>11.2 Vydané právní předpisy</h3>
<p>Obecně závazné vyhlášky a nařízení obce jsou na stránce <a href="stranka.html?s=vyhlasky-a-narizeni">Vyhlášky a nařízení</a> a ve <a href="https://sbirkapp.gov.cz/">Sbírce právních předpisů územních samosprávných celků</a>.</p>
<h2>12. Úhrady za poskytování informací</h2>
<h3>12.1 Sazebník úhrad za poskytování informací</h3>
<p><mark class="todo">K doplnění: sazebník úhrad (nebo „Obec za poskytování informací úhradu nepožaduje“).</mark></p>
<h3>12.2 Usnesení nadřízených orgánů o výši úhrad za poskytnutí informací</h3>
<p>Obec neobdržela žádné rozhodnutí nadřízeného orgánu o výši úhrady.</p>
<h2>13. Licenční smlouvy</h2>
<h3>13.1 Vzory licenčních smluv</h3>
<p>Obec neposkytuje informace na základě licenčních smluv.</p>
<h3>13.2 Výhradní licence</h3>
<p>Obec neposkytla žádnou výhradní licenci.</p>
<h2>14. Výroční zpráva podle zákona o svobodném přístupu k informacím</h2>
<p>Výroční zprávu o poskytování informací za předchozí kalendářní rok obec zveřejňuje vždy do 1. března. <mark class="todo">K doplnění: výroční zprávy (PDF) za poslední roky.</mark></p>','urad','12','https://benetice.net/povinne-zverejnovane-informace/') on conflict (slug) do nothing;
insert into public.pages (slug,title,body,section,sort,legacy_url) values ('jednaci-rad-obce','Jednací řád obce','','urad','13','https://benetice.net/jednaci-rad-obce/') on conflict (slug) do nothing;
insert into public.pages (slug,title,body,section,sort,legacy_url) values ('prohlaseni-o-pristupnosti','Prohlášení o přístupnosti','<p>Obec Benetice se zavazuje zpřístupnit své internetové stránky v souladu se zákonem č. 99/2019 Sb., o přístupnosti internetových stránek a mobilních aplikací, kterým se provádí směrnice Evropského parlamentu a Rady (EU) 2016/2102.</p>
<p>Toto prohlášení se vztahuje na internetové stránky <a href="https://benetice.net">benetice.net</a>.</p>
<h2>Stav souladu</h2>
<p>Tyto internetové stránky jsou <strong>částečně v souladu</strong> se zákonem č. 99/2019 Sb. a s normou EN 301 549 (WCAG 2.1 na úrovni AA), a to kvůli nesouladům uvedeným níže.</p>
<h2>Nepřístupný obsah</h2>
<ul>
<li>Některé dokumenty převzaté z původních stránek (zejména naskenované PDF a plakáty ve formě obrázku) nemají textovou podobu. Obsah těchto dokumentů vám na požádání rádi přečteme nebo pošleme v textové podobě.</li>
<li>Vložený informační kanál Munipolis a odkazy na Facebook a fotogalerii Rajče provozují třetí strany, obec jejich přístupnost neovlivní.</li>
</ul>
<h2>Vypracování prohlášení</h2>
<p>Prohlášení bylo vypracováno dne 12. 12. 2026 na základě vlastního posouzení provedeného obcí. Prohlášení bude přezkoumáno nejméně jednou ročně.</p>
<h2>Zpětná vazba a kontakty</h2>
<p>Pokud narazíte na problém s přístupností nebo potřebujete obsah v jiné podobě, napište na <a href="mailto:ou.benetice@seznam.cz">ou.benetice@seznam.cz</a>, zavolejte na <a href="tel:+420725101306">725 101 306</a> nebo pošlete zprávu do datové schránky cxxavch. Odpovíme bez zbytečného odkladu.</p>
<h2>Postupy pro vymáhání</h2>
<p>Pokud nebudete s vyřízením spokojeni, můžete se obrátit na Digitální a informační agenturu, která dohlíží na dodržování zákona o přístupnosti: <a href="https://www.dia.gov.cz">www.dia.gov.cz</a>.</p>','urad','14','https://benetice.net/prohlaseni-o-pristupnosti/') on conflict (slug) do nothing;
insert into public.pages (slug,title,body,section,sort,legacy_url) values ('o-obci','O obci','<p>Benetice najdete 10 km severně od města Třebíč ve výšce 566 m nad mořem. Správní obvod obce s rozšířenou působností – město Třebíč. Katastrální území má rozlohu 491 ha. K 1. 12. 2026 žije v obci 188 obyvatel (Benetice 132, místní část Věstoňovice 56). Benetice měly vlastní samosprávu až do roku 1978. Poté byla obec integrována pod MNV Svatoslav. Od roku 1990 má obec opět samosprávu vlastní. Hlavní dominantu Benetic tvoří kostel sv. Marka, vystavěný v letech 1853–1859. Ráz krajiny je členitý, kopcovitý s rozptýlenými žulosyenitovými ostrůvky a balvanitými útvary. Zeměpisné souřadnice 49.2976369 N, 15.8673328 E.</p>','obec','15','https://benetice.net/o-obci/') on conflict (slug) do nothing;
insert into public.pages (slug,title,body,section,sort,legacy_url) values ('zivot-v-obci','Život v obci','','zivot','16','https://benetice.net/zivot-v-obci/') on conflict (slug) do nothing;
insert into public.pages (slug,title,body,section,sort,legacy_url) values ('hasici-benetice','Hasiči Benetice','<p>Sbor dobrovolných hasičů Benetice. Aktuality jednotky najdete na <a href="https://www.facebook.com/jsdhbenetice">Facebooku JSDH Benetice</a>.</p>','zivot','17','https://benetice.net/zivot-v-obci/hasici-benetice/') on conflict (slug) do nothing;
insert into public.pages (slug,title,body,section,sort,legacy_url) values ('knihovna','Knihovna','','zivot','18','https://benetice.net/zivot-v-obci/knihovna/') on conflict (slug) do nothing;
insert into public.pages (slug,title,body,section,sort,legacy_url) values ('kostel-sv-marka','Kostel sv. Marka a fara','<p>Hlavní dominantu Benetic tvoří kostel sv. Marka, vystavěný v letech 1853–1859.</p>','zivot','19','https://benetice.net/zivot-v-obci/kostel-sv-marka/') on conflict (slug) do nothing;
insert into public.pages (slug,title,body,section,sort,legacy_url) values ('rozpis-uklid','Rozpis úklidu kostela','','zivot','20','https://benetice.net/zivot-v-obci/kostel-sv-marka/rozpis-uklid/') on conflict (slug) do nothing;
insert into public.pages (slug,title,body,section,sort,legacy_url) values ('zpravodaj-obce','Zpravodaj obce','','zivot','21','https://benetice.net/zivot-v-obci/zpravodaj-obce-benetice/') on conflict (slug) do nothing;
insert into public.pages (slug,title,body,section,sort,legacy_url) values ('kronika-obce','Kronika obce','','zivot','22','https://benetice.net/kronika-obce-benetice/') on conflict (slug) do nothing;
insert into public.pages (slug,title,body,section,sort,legacy_url) values ('zs-benetice','ZŠ Benetice','','zs','23','https://benetice.net/zs-benetice/') on conflict (slug) do nothing;
insert into public.pages (slug,title,body,section,sort,legacy_url) values ('zs-zakladni-informace','Základní informace','','zs','24','https://benetice.net/zs-benetice/zakladni-informace/') on conflict (slug) do nothing;
