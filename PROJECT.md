# Időceruza – projektállapot

Statikus, magyar nyelvű, függőségmentes vizuális időjelző. Az `index.html` a nyitóoldal, az időzítő az `app.html` címen érhető el; mindkettő helyben, offline megnyitható. Nincs adatgyűjtés, reklám vagy külső szolgáltatás. Használat és publikálás: `README.md`.

## Szerkezet

- `index.html`, `landing.css`, `js/landing.js`: magyar nyitóoldal, relatív alkalmazáshivatkozás.
- `js/download-config.js`: alapból null Windows-letöltés; csak ellenőrzött release után engedélyezett.
- `scripts/prepare-windows-download.mjs`: opcionális Node 18+ karbantartói segéd, GitHub Release és telepítő ellenőrzése publikálás előtt.
- `PUBLISHING.md`, `.nojekyll`: pontos GitHub Pages- és Releases-lépések, build nélküli statikus publikálás.
- `app.html`: gyermeknézet és tanári panel; hat gyorsbeállítás, teljes idő, darabszám, színelosztás, előnézet, összecsukható megjelenítés, vezérlés.
- `styles.css`: 10dvh felső idősáv, 78dvh ceruzaterület, alsó eszközsáv. A gyermeknézet nem görgethető; a tanári panel belül görgethető.
- `js/timer.js`: abszolút határidős időzítő, elosztási és validálási függvények, migráció, arányos eltűnési határok. Node alatt is importálható.
- `js/app.js`: felület, előnézet, SVG-rajzolás, mentés, helyi óra, teljes képernyő és Wake Lock.
- `tests/timer.test.cjs`: időzítő és beállítási számítások tesztjei.
- `tests/settings-ui.test.cjs`: vezérlési integrációs tesztek minimális DOM-helyettesítővel, nem valódi böngészőben.

## Aktuális beállítási modell

A beállítás `{ durationMs, mode: 'auto'|'custom', counts: [zöld, barna, piros] }`. A teljes idő egész másodpercben adható meg (1 másodperc–7200 perc, a korábbi maximális összidő megőrzésével). A ceruzánkénti idő származtatott érték: `durationMs / összesCeruza`, nincs egész másodpercre kerekítve. Az eltűnés az egyes `durationMs * k / összesCeruza` határokhoz kötött; a visszaszámlálás a teljes megadott időt használja.

A teljes idő és a darabszám független. Automatikus módban 3–60 ceruza, 67/22/11 arány, legnagyobb törtrész szerinti kerekítés és mindhárom színből legalább egy. Egyéni módban 1–60 ceruza, a barna és piros szerkeszthető, a zöld a maradék. Egyéni módban színenként 0 is lehet. A felület a barna/piros értékeket a megmaradó férőhelyre korlátozza; a mag az érvénytelen kombinációkat elutasítja.

Gyorsbeállítások (perc → ceruza): 10→10, 15→10, 20→10, 30→12, 45→9, 60→12, automatikus színelosztással. A szakaszidők és a ceruzaidő legfeljebb 3 tizedes másodperccel jelennek meg; ez csak kijelzési közelítés.

Az Indítás érvényesít, ment, bezárja a panelt és indul; nincs külön alkalmazás gomb. Futás és szünet alatt az időzítési mezők zároltak, a megjelenítés módosítható. A panel megnyitása nem állítja meg a futást. Aktív/szünetelő időzítés újrakezdése külön megerősítést kér; utána kész állapotból külön indítható. Lejárat után nincs automatikus újraindítás. Az érvényes szerkesztés azonnali előnézetet ad, mentése az Indításkor történik.

A `localStorage` kulcs `idoceruza.settings.v2`; a korábbi v1 `{counts, seconds}` beállításból megőrzi a teljes időt és a színelosztást, egyéni módként. A v1 mentést nem törli. A `idoceruza.view.v1` változatlan. Újratöltéskor kész állapot, futás nem áll helyre.

## Megőrzött vizuális és eszközfunkciók

Lakkozott, három oldallapos SVG ceruzák, fahegy, színazonos bél, gradiensek és egyedi belső azonosítók. Rögzített rácshelyek, színcsoportok közti nagyobb térköz; eltűnés `visibility: hidden`, nincs mozgás. Az óra/visszaszámlálás külön kapcsolható; kör/négyzet/háromszög, szünetjelzés és következő tevékenység választható. A tevékenység kiválasztása csak bekapcsolt funkciónál látszik. 16 ceruza fölött láthatósági figyelmeztetés.

## Ellenőrzés és korlátok

Futtatás: `node --test tests/*.test.cjs`, `node --check js/app.js`, `node --check js/timer.js`. Ténylegesen ellenőrzött: háttéridő, szünet/folytatás, lejárat, arányos kiosztás, a négy megadott számítási példa, idő/darabszám függetlensége, tört másodperces határok, automatikus elosztás 3–60 között, egyéni határesetek, validálás, migráció; DOM-helyettesítővel indítás/panelbezárás, zárolás, újrakezdés-megerősítés, feltételes tevékenységválasztó, lejárat utáni kézi indítás és újratöltés. Összesen 15 sikeres automatizált teszt, sikeres szintaxis- és HTML-azonosító-ellenőrzés.

A böngészővezérlő jelenleg „browser access host is unavailable” hibát ad. Emiatt az új panel vizuális és valódi böngészős ellenőrzése még hátravan. A korábbi 1366×768, 1920×1080 és 1280×800 képernyőképek sem készültek el. A 6–8 méteres olvashatóság csak valódi tantermi próbával igazolható. A Date.now-alapú időzítést a rendszeróra kézi megváltoztatása érinti; a Wake Lock/teljes képernyő támogatás- és jogosultságfüggő. A file:// helyi mentése böngészőfüggő.


## GitHub Pages-előkészítés

A nyitóoldal külön HTML/CSS/JS; a működő időzítő JS/CSS fájljai változatlanok. A teszt belépőoldala `app.html` lett. Minden betöltött erőforrás relatív; nincs roothoz kötött útvonal, távoli font, követőkód vagy reklám. A landing oldalon a letöltés alapból rejtett. A release-linket a karbantartói segédprogram csak közzétett, stabil, ténylegesen elérhető `.exe`/`.msi` ellenőrzése után állítja be. A böngésző nem kér le GitHub API-adatokat; törlés előtt a letöltést a konfiguráció újrapublikálásával kell kikapcsolni.

A közzéteendő fájlok kézi és mintakereséses ellenőrzése nem talált személyes helyi útvonalat, e-mailt vagy hitelesítési adatot. A `.gitignore` kizárja a gyakori helyi titok-, napló- és telepítőfájlokat. A publikálás fájllistája explicit a PUBLISHING.md-ben. Nincs új csomag vagy fizetős szolgáltatás.

A publikálási előkészítés ellenőrzése: összesen 20 sikeres automatizált teszt (15 korábbi és 5 publikálási teszt), sikeres landing/segédprogram szintaxisellenőrzés. A publikálási tesztek a projekt-alútvonalon működő relatív hivatkozásokat, a rejtett/alapeseti letöltést, a verzióhoz kötött link megjelenítését és szimulált release-válaszokkal a hiányzó/draft/prerelease/nem elérhető telepítő elutasítását ellenőrzik. Valódi telepítő nem létezik, annak letöltését nem teszteltük. A nyitóoldal vizuális megjelenítése nem igazolt: a böngészőhost nem volt elérhető, a natív felület navigáció után nem adott kezelhető webes tartalmat.

A GitHub connector azonosított egy bejelentkezett fiókot, de nem támogat repository-létrehozási vagy Pages-konfigurálási műveletet. A helyi `gh auth status` érvénytelen hitelesítést jelzett. Natív Chrome-on a repository-létrehozási lap nem vált kezelhetővé. Új nyilvános repository és Pages-site ezért nem jött létre; fizetős szolgáltatást nem aktiváltunk. A folytatás pontos lépései a PUBLISHING.md-ben vannak, nincs szükség kódmódosításra a publikáláshoz.

## Egységes editorial ceruzák (helyi munkaváltozat)

A nyitóoldal és az időzítő most a `js/pencil.js` közös, helyi SVG-komponenst használja. A 03-as nyitóoldali változat rajzolata és három színe az alap; a geometriai jelölés opcionális. Az SVG `xMidYMax meet` aránytartó beállítást kapott. Az alkalmazás cellái a ceruzát természetes arányban, alul igazítva méretezik, a színcsoportok közti rés nagyobb. Az eltűnés továbbra is a rögzített cella elrejtése. A korábbi `illustration-preview/variant-3.svg` a designválasztó történeti előnézete; a működő nyitóoldal nem tölti be.

A `pencil-comparison.html` helyi összehasonlító előnézet ugyanazt a komponenst mutatja nyitóoldali és kisebb méretben, valamint 3, 6, 9, 12, 15 és 20 ceruzával, 390, 1280, 1366 és 1920 px széles modellezett keretekben. A 20 meglévő automatizált teszt és a három érintett JS-fájl szintaxisellenőrzése sikeres. Valódi böngészős képernyőkép és 6–8 méteres tantermi olvashatósági próba még szükséges; a helyi környezetben nem volt elérhető böngészőautomatizáló parancs.
