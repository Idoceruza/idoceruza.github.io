# Időceruza

Ingyenes, inkluzív vizuális időjelző pedagógusok számára.

Magyar nyelvű, vizuális időjelző tantermi használatra. Nyisd meg az `index.html` nyitóoldalt, kattints az **Alkalmazás megnyitása** gombra (vagy nyisd meg közvetlenül az `app.html` fájlt), majd a bal alsó beállításikonra kattintva válassz időtartamot és nyomd meg az **Indítás** gombot. A beállítások megnyitása nem állítja meg az időt. A **Szünet**, **Folytatás** és **Újrakezdés** ugyanitt érhető el.

A zöld ceruza azt jelzi, hogy még kezdhető új tevékenység. A barna a folyamatban lévő tevékenység nyugodt befejezését támogatja. A piros a közelgő váltást jelzi, sürgetés nélkül. Minden ceruza ugyanannyi időt képvisel, és eltűnéskor üresen hagyja a helyét.

A tanári panelen 10, 15, 20, 30, 45 és 60 perces gyorsbeállítások választhatók. Egyénileg először a teljes időt add meg percben és opcionálisan másodpercben, majd a ceruzaszámot. A teljes idő nem változik a ceruzaszám módosításával; az egy ceruzára jutó idő automatikusan számítódik. Például 45 perc és 12 ceruza esetén egy ceruza 3 perc 45 másodperc. Tört másodperces ceruzaidő esetén is pontosan a megadott teljes időig tart a visszaszámlálás.

Automatikus elosztásnál 3–60 ceruza választható, körülbelül 67% zöld, 22% barna és 11% piros aránnyal, mindegyikből legalább eggyel. Egyéni módban 1–60 ceruza lehet: a barna és piros darabszámot adhatod meg, a zöld a maradék. A panel mindhárom szakasz darabszámát és időtartamát megmutatja, az előnézet azonnal frissül.

Az **Indítás** alkalmazza és menti az érvényes beállításokat, bezárja a panelt és elindítja a visszaszámlálást. Futás és szünet alatt az időzítési mezők zároltak. Az **Újrakezdés** aktív időzítésnél külön megerősítést kér, majd a teljes időre áll vissza, indításra készen. A korábbi mentések teljes időtartama és színelosztása automatikusan átkerül az új rendszerbe. Újratöltéskor az időzítő nem indul magától.

Az összecsukható **Megjelenítési beállítások** alatt kapcsolható a helyi óra, a visszaszámlálás, a geometriai jelölések, a szünetjelzés, a következő tevékenység és a teljes képernyő. A következő tevékenység választója csak a funkció bekapcsolásakor jelenik meg. Sok ceruza esetén a panel kevesebb ceruzát, így nagyobb időegységet javasol ugyanahhoz a teljes időhöz.

Az alkalmazás teljes mappája internet nélkül használható; az online oldal meglátogatása önmagában nem teszi azt offline elérhetővé. A statikus publikálás és a későbbi Windows-telepítő GitHub Releases-en történő terjesztésének pontos lépéseit a [PUBLISHING.md](PUBLISHING.md) tartalmazza. A Windows-letöltési gomb csak ellenőrzött, valóban közzétett telepítő konfigurálása után jelenik meg. Nincs szerver, adatgyűjtés, reklám, követőkód vagy külső szolgáltatás.

Ismert korlátok: a teljes képernyő és a képernyő ébren tartása böngészőtől, jogosultságtól és HTTPS-től függ. A `file://` alatti helyi mentést egyes böngészők korlátozzák. A rendszeróra kézi megváltoztatása az abszolút határidős időzítést is érinti. Sok ceruza 13–16 colos kijelzőn vékony lesz; nagyobb időegység javasolt. A 6–8 méteres láthatóságot a célteremben kell ellenőrizni.

Bevezetéskor előbb magyarázd el a három szín jelentését a gyerekeknek, majd próbáljátok ki rövid, tét nélküli tevékenységgel. A jelzőt közös tájékozódási eszközként használd.
