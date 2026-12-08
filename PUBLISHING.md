# GitHub Pages-publikálás

Az oldal és az időjelző tisztán statikus. Nincs build, szerveroldali kód, adatbázis, csomagtelepítés vagy fizetős szolgáltatás. A GitHub Free nyilvános repository esetén támogatja a Pages-t. A nyitóoldal `index.html`, az alkalmazás `app.html`; mindkettő projekt-alútvonal alatt is működik.

## 1. Nyilvános repository létrehozása

1. Jelentkezz be a GitHub-fiókodba. A jobb felső **+ → New repository** menüben válaszd ki a saját fiókodat tulajdonosnak.
2. Repository name: `idoceruza`. Leírás például: „Magyar nyelvű, vizuális időjelző tantermi használatra.”
3. Válaszd a **Public** láthatóságot. Nem szükséges csomagot váltani, saját domaint vagy fizetős szolgáltatást választani.
4. Ne kérj előre létrehozott README-t, majd kattints a **Create repository** gombra. Ha ez a repositorynév már foglalt a saját fiókodban, válassz másik nevet; meglévő projekt tartalmát ne írd felül.

## 2. Az ellenőrzött fájlok feltöltése

Az üres repositoryban válaszd az **uploading an existing file** hivatkozást (később **Add file → Upload files**). Az alábbi tartalmat töltsd fel, a könyvtárstruktúrát megtartva, majd **Commit changes**:

```text
index.html
app.html
landing.css
styles.css
js/
  app.js
  timer.js
  landing.js
  download-config.js
scripts/
  prepare-windows-download.mjs
tests/
  timer.test.cjs
  settings-ui.test.cjs
  publishing.test.cjs
README.md
PROJECT.md
PUBLISHING.md
.gitignore
.nojekyll
```

A rejtett `.nojekyll` fájl üres. Ha a fájlválasztó nem mutatja, a repositoryban **Add file → Create new file** alatt `.nojekyll` néven is létrehozhatod. A `.gitignore`-t ugyanígy viheted fel a helyi fájl tartalmával. Helyi rejtett mappát, `.env` fájlt, kulcsot, naplót vagy böngészőprofilt ne tölts fel. A fájlok listája szándékosan explicit: nincs szükség a teljes szülőmappára.

Ha Git-et használsz, ugyanezeket a fájlokat commitold a `main` ágra, és pushold az új repositoryba. A commit szerzőjének adatai a nyilvános előzményekben látszanak; szükség esetén a GitHub **Settings → Emails → Keep my email addresses private** alatt látható saját noreply-címet állítsd be Gitben. Hitelesítési adatot ne írj fájlba vagy remote URL-be.

## 3. GitHub Pages bekapcsolása

1. A repositoryban **Settings → Pages**.
2. **Build and deployment → Source: Deploy from a branch**.
3. **Branch: main**, mappa: **/(root)**, majd **Save**.
4. Várd meg a Pages közzététel sikerét. A Pages beállításoknál megjelenő **Visit site** link a tényleges oldal címe. Projektoldalnál jellemzően `https://TULAJDONOS.github.io/idoceruza/`.
5. Ha választható, az **Enforce HTTPS** legyen bekapcsolva. Saját domain nem szükséges.
6. A jövőben a `main` ág gyökerébe feltöltött módosítások után a Pages újra közzéteszi az oldalt. Nincs szükség saját Actions-workflow-ra.

Hivatalos leírás: [Pages forrásának beállítása](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## 4. Közzététel utáni próba

- Nyisd meg a Pages tényleges címét, majd az **Alkalmazás megnyitása** gombot. Az URL végén `app.html` legyen.
- Állíts be rövid időt, indítsd, szüneteltesd és folytasd; ellenőrizd a lejáratot.
- A böngésző hálózati nézetében az oldalon és az alkalmazáson belül csak a saját statikus fájlok töltődjenek le. A Windows-letöltés kizárólag kattintáskor nyit GitHub-hivatkozást.
- Telepítő hiányában a nyitóoldalon ne legyen letöltési gomb.
- A teljes mappát internet nélkül megnyitva az `index.html` és az `app.html` is használható. Egy korábbi online látogatás önmagában nem jelent offline telepítést.
- Az újratöltött időzítő kezdésre kész állapotú; a korábbi beállítások ugyanabban a böngészőben megmaradnak.

## Későbbi Windows-telepítő a GitHub Releases-ben

A telepítő még nincs elkészítve. A weboldal nem állítja, hogy létezik, és alapból nem jelenít meg letöltési gombot. A későbbi Windows-csomag az `app.html` fájlt nyissa meg, és az alkalmazás minden helyi erőforrását tartalmazza; az időzítőhöz nincs szükség hálózatra.

1. Készítsd el és Windows alatt ténylegesen próbáld ki az `.exe` vagy `.msi` telepítőt.
2. A repository **Releases → Draft a new release** felületén adj meg új taget (pl. `v1.0.0`), címet és magyar kiadási megjegyzést. A telepítőt stabil fájlnévvel csatold, pl. `Idoceruza-Setup.exe`. Ne csak a forráskód-archívumot tedd közzé.
3. **Publish release**: a letöltéshez nyilvános, nem draft és nem prerelease kiadás kell. A telepítőt először a release saját oldaláról próbáld letölteni.
4. A projektmappában Node.js 18 vagy újabb verzióval futtasd, a helyőrzőket a saját repositorydra és tagre cserélve:

   ```sh
   node scripts/prepare-windows-download.mjs TULAJDONOS/idoceruza v1.0.0 Idoceruza-Setup.exe
   ```

   Nem kell `npm install`. A segédprogram a nyilvános GitHub API-n ellenőrzi a közzétett release-t, a nem üres telepítőassetet és a letöltés HTTP-elérhetőségét. Nem kér tokent. Siker esetén a `js/download-config.js`-be az adott taghez kötött, ellenőrzött linket írja; hiba esetén a gomb rejtve marad.
5. A létrejött `js/download-config.js` fájlt töltsd fel/commitold a repository `main` ágába. A Pages újrapublikálása után megjelenik a **Windows-telepítő letöltése** gomb és a verzió.
6. Minden későbbi webes közzététel előtt futtasd újra az ellenőrzést. A release vagy asset eltávolítása előtt kapcsold ki a gombot, publikáld a konfigurációt, és csak utána töröld a telepítőt:

   ```sh
   node scripts/prepare-windows-download.mjs --disable
   ```

A nyitóoldal nem függ futás közbeni GitHub API-hívástól; az elérhetőség ellenőrzése publikáláskor történik. Utólag, a weboldal frissítése nélkül törölt release-t a statikus oldal nem tudja észlelni. Az ellenőrzés a letölthetőséget igazolja, nem helyettesíti a telepítő Windows alatti tesztelését. Hivatalos háttér: [GitHub Release-hivatkozások](https://docs.github.com/en/repositories/releasing-projects-on-github/linking-to-releases).

## Ellenőrzés publikálás előtt

```sh
node --test tests/*.test.cjs
node --check js/landing.js
node --check scripts/prepare-windows-download.mjs
```

A Node csak a fejlesztői ellenőrzéshez és a későbbi letöltés előkészítéséhez kell. A weboldalnak és az alkalmazásnak nincs Node-függősége.

A mostani fájlok kézi átvizsgálása és mintakeresése nem talált személyes helyi útvonalat, e-mail címet, hitelesítési kulcsot vagy tokent. Nincs beágyazott analitika, reklám, távoli betűkészlet vagy külső futásidejű erőforrás. Később hozzáadott fájlokat és release-csomagokat külön is vizsgálj át. A GitHub tárhelyként saját szolgáltatói naplókat kezelhet; ez nem az alkalmazás adatgyűjtése.
